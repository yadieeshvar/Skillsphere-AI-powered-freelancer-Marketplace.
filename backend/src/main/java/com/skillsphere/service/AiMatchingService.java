package com.skillsphere.service;

import com.skillsphere.model.FreelancerProfile;
import com.skillsphere.model.Job;
import lombok.Builder;
import lombok.Data;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AiMatchingService {

    @Data
    @Builder
    public static class MatchResult {
        private double score;
        private Breakdown breakdown;
    }

    @Data
    @Builder
    public static class Breakdown {
        private int skillOverlap;
        private int ratingScore;
        private int experienceMatch;
        private int budgetFit;
        private int locationScore;
        private int completionRate;
    }

    public MatchResult computeMatchScore(FreelancerProfile freelancer, Job job) {
        Breakdown.BreakdownBuilder breakdown = Breakdown.builder();

        // 1. Skill Overlap (35%)
        Set<String> freelancerSkills = freelancer.getSkills().stream()
                .map(s -> s.getName().toLowerCase().trim())
                .collect(Collectors.toSet());

        Set<String> jobSkills = job.getSkills().stream()
                .map(s -> s.toLowerCase().trim())
                .collect(Collectors.toSet());

        if (!jobSkills.isEmpty() && !freelancerSkills.isEmpty()) {
            Set<String> intersection = new HashSet<>(freelancerSkills);
            intersection.retainAll(jobSkills);

            Set<String> union = new HashSet<>(freelancerSkills);
            union.addAll(jobSkills);

            double jaccard = (double) intersection.size() / union.size();
            breakdown.skillOverlap((int) Math.round(jaccard * 100));
        } else if (jobSkills.isEmpty()) {
            breakdown.skillOverlap(100);
        } else {
            breakdown.skillOverlap(0);
        }

        // 2. Rating Score (20%)
        // Standard score is 100 for a 5.0 rating, 80 for 4.0, etc.
        // We will default to a 4.0 (80 points) if they don't have reviews yet
        double avgRating = freelancer.getReputationScore() > 0 ? freelancer.getReputationScore() / 20.0 : 4.0;
        breakdown.ratingScore((int) Math.round((Math.min(avgRating, 5.0) / 5.0) * 100));

        // 3. Experience Match (15%)
        String experienceLevel = job.getExperienceLevel() != null ? job.getExperienceLevel().toLowerCase() : "intermediate";
        double yearsOfExperience = computeYearsOfExperience(freelancer.getExperience());

        int expMatchScore = 50;
        if ("entry".equals(experienceLevel)) {
            if (yearsOfExperience <= 2) expMatchScore = 100;
            else expMatchScore = 80;
        } else if ("intermediate".equals(experienceLevel)) {
            if (yearsOfExperience >= 2 && yearsOfExperience <= 5) expMatchScore = 100;
            else if (yearsOfExperience < 2) expMatchScore = (int) Math.round((yearsOfExperience / 2.0) * 100);
            else expMatchScore = 80;
        } else if ("expert".equals(experienceLevel)) {
            if (yearsOfExperience >= 5) expMatchScore = 100;
            else expMatchScore = (int) Math.round((yearsOfExperience / 5.0) * 100);
        }
        breakdown.experienceMatch(expMatchScore);

        // 4. Budget Fit (15%)
        double freelancerRate = freelancer.getHourlyRate();
        double budgetMin = (job.getBudget() != null && job.getBudget().getMin() != null) ? job.getBudget().getMin() : 0.0;
        double budgetMax = (job.getBudget() != null && job.getBudget().getMax() != null) ? job.getBudget().getMax() : 0.0;

        if (budgetMax == 0.0 && budgetMin == 0.0) {
            breakdown.budgetFit(100);
        } else if (budgetMax > 0.0 && freelancerRate >= budgetMin && freelancerRate <= budgetMax) {
            breakdown.budgetFit(100);
        } else if (budgetMax > 0.0) {
            double midBudget = (budgetMin + budgetMax) / 2.0;
            double diff = Math.abs(freelancerRate - midBudget);
            double range = midBudget > 0 ? midBudget : 1.0;
            double ratio = Math.max(0.0, 1.0 - (diff / range));
            breakdown.budgetFit((int) Math.round(ratio * 100));
        } else {
            double diff = Math.abs(freelancerRate - budgetMin);
            double ratio = Math.max(0.0, 1.0 - (diff / Math.max(budgetMin, 1.0)));
            breakdown.budgetFit((int) Math.round(ratio * 100));
        }

        // 5. Location Score (10%)
        if (job.getLocation() != null && job.getLocation().isRemote()) {
            breakdown.locationScore(100);
        } else {
            String fCity = freelancer.getLocation() != null && freelancer.getLocation().getCity() != null ? freelancer.getLocation().getCity().toLowerCase().trim() : "";
            String jCity = job.getLocation() != null && job.getLocation().getCity() != null ? job.getLocation().getCity().toLowerCase().trim() : "";
            String fCountry = freelancer.getLocation() != null && freelancer.getLocation().getCountry() != null ? freelancer.getLocation().getCountry().toLowerCase().trim() : "";
            String jCountry = job.getLocation() != null && job.getLocation().getCountry() != null ? job.getLocation().getCountry().toLowerCase().trim() : "";

            if (!fCity.isEmpty() && fCity.equals(jCity)) {
                breakdown.locationScore(100);
            } else if (!fCountry.isEmpty() && fCountry.equals(jCountry)) {
                breakdown.locationScore(70);
            } else if (freelancer.getLocation() != null && freelancer.getLocation().getLat() != null &&
                    freelancer.getLocation().getLng() != null && job.getLocation() != null &&
                    job.getLocation().getLat() != null && job.getLocation().getLng() != null) {
                double distKm = calculateDistance(
                        freelancer.getLocation().getLat(), freelancer.getLocation().getLng(),
                        job.getLocation().getLat(), job.getLocation().getLng()
                );
                if (distKm <= 50) breakdown.locationScore(90);
                else if (distKm <= 200) breakdown.locationScore(60);
                else if (distKm <= 1000) breakdown.locationScore(30);
                else breakdown.locationScore(10);
            } else {
                breakdown.locationScore(50); // Unknown - neutral
            }
        }

        // 6. Completion Rate (5%)
        breakdown.completionRate(freelancer.getOnTimeDelivery());

        // Weighted Average
        Breakdown finalBreakdown = breakdown.build();
        double score = finalBreakdown.getSkillOverlap() * 0.35 +
                       finalBreakdown.getRatingScore() * 0.20 +
                       finalBreakdown.getExperienceMatch() * 0.15 +
                       finalBreakdown.getBudgetFit() * 0.15 +
                       finalBreakdown.getLocationScore() * 0.10 +
                       finalBreakdown.getCompletionRate() * 0.05;

        double roundedScore = Math.round(score * 10.0) / 10.0;

        return MatchResult.builder()
                .score(roundedScore)
                .breakdown(finalBreakdown)
                .build();
    }

    private double computeYearsOfExperience(List<FreelancerProfile.Experience> experiences) {
        if (experiences == null || experiences.isEmpty()) return 0.0;

        long totalDays = 0;
        LocalDateTime now = LocalDateTime.now();

        for (FreelancerProfile.Experience exp : experiences) {
            LocalDateTime from = exp.getFrom();
            LocalDateTime to = exp.isCurrent() || exp.getTo() == null ? now : exp.getTo();

            if (from != null) {
                totalDays += Duration.between(from, to).toDays();
            }
        }

        return Math.round((totalDays / 365.0) * 10.0) / 10.0;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double R = 6371.0; // Earth radius in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2.0) * Math.sin(dLat / 2.0) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2.0) * Math.sin(dLon / 2.0);
        double c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));
        return R * c;
    }
}
