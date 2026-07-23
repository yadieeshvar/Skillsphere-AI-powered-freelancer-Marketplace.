const { calculateDistance } = require('../utils/helpers');

/**
 * Compute AI match score between a freelancer and a job
 *
 * Weights:
 *   skillOverlap   35%  - Jaccard similarity of skills
 *   ratingScore    20%  - (averageRating / 5) * 100
 *   experienceMatch 15% - level mapping vs freelancer years of experience
 *   budgetFit      15%  - closeness of hourlyRate to job budget
 *   locationScore  10%  - remote / same city / distance-based
 *   completionRate  5%  - onTimeDelivery percentage
 *
 * @param {object} freelancer - FreelancerProfile document (populated user)
 * @param {object} job - Job document
 * @returns {{ score: number, breakdown: object }}
 */
const computeMatchScore = (freelancer, job) => {
  const breakdown = {
    skillOverlap: 0,
    ratingScore: 0,
    experienceMatch: 0,
    budgetFit: 0,
    locationScore: 0,
    completionRate: 0,
  };

  // ─── 1. Skill Overlap (Jaccard Similarity × 35) ───────────────────────────
  const freelancerSkills = new Set(
    (freelancer.skills || []).map((s) => (typeof s === 'string' ? s : s.name).toLowerCase().trim())
  );
  const jobSkills = new Set(
    (job.skills || []).map((s) => s.toLowerCase().trim())
  );

  if (jobSkills.size > 0 && freelancerSkills.size > 0) {
    const intersection = [...freelancerSkills].filter((s) => jobSkills.has(s));
    const union = new Set([...freelancerSkills, ...jobSkills]);
    const jaccard = intersection.length / union.size;
    breakdown.skillOverlap = Math.round(jaccard * 100);
  } else if (jobSkills.size === 0) {
    // No required skills — full score
    breakdown.skillOverlap = 100;
  }

  // ─── 2. Rating Score (20) ─────────────────────────────────────────────────
  const avgRating = freelancer.averageRatingValue || freelancer.averageRating || 0;
  breakdown.ratingScore = Math.round((Math.min(avgRating, 5) / 5) * 100);

  // ─── 3. Experience Match (15) ─────────────────────────────────────────────
  const experienceLevel = (job.experienceLevel || 'intermediate').toLowerCase();
  const yearsOfExperience = _computeYearsOfExperience(freelancer.experience || []);

  const experienceMap = {
    entry: { ideal: 1, range: [0, 2] },
    intermediate: { ideal: 3, range: [2, 5] },
    expert: { ideal: 7, range: [5, 100] },
  };

  const levelConfig = experienceMap[experienceLevel] || experienceMap['intermediate'];
  const [min, max] = levelConfig.range;

  if (yearsOfExperience >= min && yearsOfExperience <= max) {
    breakdown.experienceMatch = 100;
  } else if (yearsOfExperience < min) {
    // Below required: proportional score
    breakdown.experienceMatch = Math.round((yearsOfExperience / Math.max(min, 1)) * 100);
  } else {
    // Overqualified: slight penalty (still good but not ideal)
    breakdown.experienceMatch = 80;
  }

  // ─── 4. Budget Fit (15) ───────────────────────────────────────────────────
  const freelancerRate = freelancer.hourlyRate || 0;
  const budgetMin = job.budget?.min || 0;
  const budgetMax = job.budget?.max || 0;

  if (budgetMax === 0 && budgetMin === 0) {
    // No budget specified — full score
    breakdown.budgetFit = 100;
  } else if (budgetMax > 0 && freelancerRate >= budgetMin && freelancerRate <= budgetMax) {
    breakdown.budgetFit = 100;
  } else if (budgetMax > 0) {
    const midBudget = (budgetMin + budgetMax) / 2;
    const diff = Math.abs(freelancerRate - midBudget);
    const range = Math.max(midBudget, 1);
    const ratio = Math.max(0, 1 - diff / range);
    breakdown.budgetFit = Math.round(ratio * 100);
  } else if (budgetMin > 0) {
    const diff = Math.abs(freelancerRate - budgetMin);
    const ratio = Math.max(0, 1 - diff / Math.max(budgetMin, 1));
    breakdown.budgetFit = Math.round(ratio * 100);
  }

  // ─── 5. Location Score (10) ───────────────────────────────────────────────
  if (job.location?.isRemote) {
    breakdown.locationScore = 100;
  } else {
    const fCity = (freelancer.location?.city || '').toLowerCase().trim();
    const jCity = (job.location?.city || '').toLowerCase().trim();
    const fCountry = (freelancer.location?.country || '').toLowerCase().trim();
    const jCountry = (job.location?.country || '').toLowerCase().trim();

    if (fCity && jCity && fCity === jCity) {
      breakdown.locationScore = 100;
    } else if (fCountry && jCountry && fCountry === jCountry) {
      breakdown.locationScore = 70;
    } else if (
      freelancer.location?.lat &&
      freelancer.location?.lng &&
      job.location?.lat &&
      job.location?.lng
    ) {
      const distKm = calculateDistance(
        freelancer.location.lat,
        freelancer.location.lng,
        job.location.lat,
        job.location.lng
      );
      if (distKm <= 50) breakdown.locationScore = 90;
      else if (distKm <= 200) breakdown.locationScore = 60;
      else if (distKm <= 1000) breakdown.locationScore = 30;
      else breakdown.locationScore = 10;
    } else {
      breakdown.locationScore = 50; // Unknown location — neutral
    }
  }

  // ─── 6. Completion Rate (5) ───────────────────────────────────────────────
  breakdown.completionRate = Math.min(freelancer.onTimeDelivery || 0, 100);

  // ─── Weighted Total Score ─────────────────────────────────────────────────
  const weights = {
    skillOverlap: 0.35,
    ratingScore: 0.20,
    experienceMatch: 0.15,
    budgetFit: 0.15,
    locationScore: 0.10,
    completionRate: 0.05,
  };

  const score = Object.keys(weights).reduce((total, key) => {
    return total + breakdown[key] * weights[key];
  }, 0);

  return {
    score: Math.round(score * 10) / 10, // rounded to 1 decimal
    breakdown,
  };
};

/**
 * Compute total years of experience from experience array
 * @param {Array} experiences
 * @returns {number} years
 */
const _computeYearsOfExperience = (experiences) => {
  if (!experiences || experiences.length === 0) return 0;

  const now = new Date();
  let totalMs = 0;

  for (const exp of experiences) {
    const from = exp.from ? new Date(exp.from) : null;
    const to = exp.to ? new Date(exp.to) : now;
    if (from && !isNaN(from)) {
      totalMs += Math.max(0, to - from);
    }
  }

  return Math.round((totalMs / (1000 * 60 * 60 * 24 * 365)) * 10) / 10;
};

module.exports = { computeMatchScore };
