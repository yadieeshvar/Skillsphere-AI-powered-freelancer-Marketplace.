const Job = require('../models/Job');
const FreelancerProfile = require('../models/FreelancerProfile');
const Milestone = require('../models/Milestone');
const Review = require('../models/Review');

/**
 * @route   GET /api/analytics/freelancer
 * @desc    Get freelancer analytics
 * @access  Private (Freelancer)
 */
exports.getFreelancerAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get jobs worked on
    const jobsWorked = await Job.countDocuments({ selectedFreelancer: userId });

    // Get earnings
    const milestones = await Milestone.find({ jobId: { $in: await Job.find({ selectedFreelancer: userId }).select('_id') } });
    const totalEarnings = milestones.reduce((sum, m) => sum + (m.amount || 0), 0);

    // Get average rating
    const reviews = await Review.find({ receiverId: userId });
    const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;

    // Get profile
    const profile = await FreelancerProfile.findOne({ user: userId });

    res.json({
      success: true,
      analytics: {
        jobsWorked,
        totalEarnings,
        averageRating,
        reviewsCount: reviews.length,
        profile: profile ? { skills: profile.skills, hourlyRate: profile.hourlyRate } : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/analytics/client
 * @desc    Get client analytics
 * @access  Private (Client)
 */
exports.getClientAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get jobs posted
    const jobsPosted = await Job.countDocuments({ clientId: userId });

    // Get active jobs
    const activeJobs = await Job.countDocuments({ clientId: userId, status: 'in_progress' });

    // Get total spent
    const jobs = await Job.find({ clientId: userId });
    const totalSpent = jobs.reduce((sum, j) => sum + (j.budget || 0), 0);

    // Get hired freelancers count
    const hiredFreelancersCount = await Job.countDocuments({
      clientId: userId,
      selectedFreelancer: { $exists: true },
    });

    res.json({
      success: true,
      analytics: {
        jobsPosted,
        activeJobs,
        totalSpent,
        hiredFreelancersCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/analytics/platform
 * @desc    Get platform-wide analytics (admin only)
 * @access  Private (Admin)
 */
exports.getPlatformAnalytics = async (req, res, next) => {
  try {
    const User = require('../models/User');

    const totalUsers = await User.countDocuments();
    const freelancers = await User.countDocuments({ role: 'freelancer' });
    const clients = await User.countDocuments({ role: 'client' });

    const totalJobs = await Job.countDocuments();
    const completedJobs = await Job.countDocuments({ status: 'completed' });

    const totalReviews = await Review.countDocuments();
    const avgPlatformRating = await Review.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' } } },
    ]);

    res.json({
      success: true,
      analytics: {
        users: {
          total: totalUsers,
          freelancers,
          clients,
        },
        jobs: {
          total: totalJobs,
          completed: completedJobs,
        },
        reviews: {
          total: totalReviews,
          averageRating: avgPlatformRating[0]?.avgRating?.toFixed(1) || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getHomeStats = async (req, res, next) => {
  try {
    const User = require('../models/User');
    const FreelancerProfile = require('../models/FreelancerProfile');

    // Count all professionals (freelancers)
    const professionals = await User.countDocuments({ role: 'freelancer' });

    // Detect user's country from request (can be from IP, headers, or frontend provides it)
    let userCountry = (req.query.country || 'Global').toString().trim();

    // Normalize country input: if it's a 2-letter code, expand to full country name when possible
    try {
      if (userCountry && userCountry.length === 2) {
        if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
          const dn = new Intl.DisplayNames(['en'], { type: 'region' });
          const expanded = dn.of(userCountry.toUpperCase());
          if (expanded) userCountry = expanded;
        }
      }
    } catch (e) {
      // ignore normalization errors and keep provided value
    }

    // Count freelancers in user's country
    let countryFreelancers = 0;
    if (userCountry && userCountry.toLowerCase() !== 'global') {
      // Use a case-insensitive regex match on the stored country field
      const regex = { $regex: userCountry.replace(/[.*+?^${}()|[\]\\]/g, ''), $options: 'i' };
      const freelancersInCountry = await FreelancerProfile.countDocuments({ 'location.country': regex });
      countryFreelancers = freelancersInCountry;
    } else {
      countryFreelancers = professionals;
    }

    // Get average rating for client satisfaction (out of 10)
    const avgRatingResult = await Review.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' } } },
    ]);
    const averageRating = avgRatingResult[0]?.avgRating || 0;
    const clientSatisfaction = Math.round(averageRating * 2); // Convert 5-star to 10-scale

    res.json({
      success: true,
      stats: {
        professionals,
        countryFreelancers,
        clientSatisfaction,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
