package com.skillsphere.controller;

import com.skillsphere.model.FreelancerProfile;
import com.skillsphere.model.Job;
import com.skillsphere.model.User;
import com.skillsphere.repository.FreelancerProfileRepository;
import com.skillsphere.repository.JobRepository;
import com.skillsphere.repository.UserRepository;
import com.skillsphere.security.UserPrincipal;
import com.skillsphere.service.AiMatchingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/freelancers")
@RequiredArgsConstructor
public class FreelancerController {

    private final FreelancerProfileRepository freelancerProfileRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final AiMatchingService aiMatchingService;

    @GetMapping
    public ResponseEntity<?> listFreelancers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(required = false) String skills,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Double minRate,
            @RequestParam(required = false) Double maxRate,
            @RequestParam(required = false) String availability,
            @RequestParam(required = false) String sort) {

        List<FreelancerProfile> profiles = freelancerProfileRepository.findAll();

        // Perform filtering in memory for simple and robust local setup
        if (skills != null && !skills.isEmpty()) {
            List<String> requiredSkills = Arrays.stream(skills.split(","))
                    .map(String::toLowerCase)
                    .map(String::trim)
                    .toList();
            profiles = profiles.stream()
                    .filter(p -> p.getSkills().stream()
                            .map(FreelancerProfile.SkillItem::getName)
                            .map(String::toLowerCase)
                            .anyMatch(requiredSkills::contains))
                    .collect(Collectors.toList());
        }

        if (city != null && !city.isEmpty()) {
            String cityLower = city.toLowerCase().trim();
            profiles = profiles.stream()
                    .filter(p -> p.getLocation() != null && p.getLocation().getCity() != null &&
                            p.getLocation().getCity().toLowerCase().contains(cityLower))
                    .collect(Collectors.toList());
        }

        if (minRate != null) {
            profiles = profiles.stream()
                    .filter(p -> p.getHourlyRate() >= minRate)
                    .collect(Collectors.toList());
        }

        if (maxRate != null) {
            profiles = profiles.stream()
                    .filter(p -> p.getHourlyRate() <= maxRate)
                    .collect(Collectors.toList());
        }

        if (availability != null && !availability.isEmpty()) {
            profiles = profiles.stream()
                    .filter(p -> availability.equalsIgnoreCase(p.getAvailability()))
                    .collect(Collectors.toList());
        }

        // Sorting
        if ("rate".equalsIgnoreCase(sort)) {
            profiles.sort(Comparator.comparingDouble(FreelancerProfile::getHourlyRate));
        } else if ("rating".equalsIgnoreCase(sort)) {
            profiles.sort((a, b) -> Double.compare(b.getReputationScore(), a.getReputationScore()));
        } else {
            // Default newest
            profiles.sort((a, b) -> {
                if (a.getCreatedAt() != null && b.getCreatedAt() != null) {
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                }
                return 0;
            });
        }

        // Pagination
        int total = profiles.size();
        int pages = (int) Math.ceil((double) total / limit);
        int fromIndex = (page - 1) * limit;
        int toIndex = Math.min(fromIndex + limit, total);

        List<FreelancerProfile> paginatedProfiles = new ArrayList<>();
        if (fromIndex < total) {
            paginatedProfiles = profiles.subList(fromIndex, toIndex);
        }

        // Nest user info
        List<Map<String, Object>> responseList = new ArrayList<>();
        for (FreelancerProfile p : paginatedProfiles) {
            Map<String, Object> item = new HashMap<>();
            item.put("profile", p);
            User u = userRepository.findById(p.getUserId()).orElse(null);
            if (u != null) {
                Map<String, Object> uInfo = new HashMap<>();
                uInfo.put("name", u.getName());
                uInfo.put("email", u.getEmail());
                uInfo.put("avatar", u.getAvatar());
                item.put("user", uInfo);
            }
            responseList.add(item);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("freelancers", responseList);
        response.put("pagination", Map.of("page", page, "limit", limit, "total", total, "pages", pages));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getFreelancerProfile(@PathVariable String id) {
        // ID could be user id or profile id. Let's find by either.
        FreelancerProfile profile = freelancerProfileRepository.findById(id)
                .orElseGet(() -> freelancerProfileRepository.findByUserId(id).orElse(null));

        if (profile == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Freelancer profile not found"));
        }

        User user = userRepository.findById(profile.getUserId()).orElse(null);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("freelancer", profile);
        if (user != null) {
            response.put("user", Map.of("id", user.getId(), "name", user.getName(), "email", user.getEmail(), "avatar", user.getAvatar()));
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/ai/recommendations")
    public ResponseEntity<?> getRecommendations(@RequestParam String jobId, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }

        Job job = jobRepository.findById(jobId).orElse(null);
        if (job == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Job not found"));
        }

        List<FreelancerProfile> freelancers = freelancerProfileRepository.findAll();
        List<Map<String, Object>> recommendations = new ArrayList<>();

        for (FreelancerProfile f : freelancers) {
            AiMatchingService.MatchResult matchResult = aiMatchingService.computeMatchScore(f, job);
            User u = userRepository.findById(f.getUserId()).orElse(null);

            Map<String, Object> item = new HashMap<>();
            item.put("freelancer", f);
            item.put("matchScore", matchResult.getScore());
            item.put("breakdown", matchResult.getBreakdown());
            if (u != null) {
                item.put("user", Map.of("name", u.getName(), "email", u.getEmail(), "avatar", u.getAvatar()));
            }
            recommendations.add(item);
        }

        // Sort by match score descending
        recommendations.sort((a, b) -> Double.compare((Double) b.get("matchScore"), (Double) a.get("matchScore")));

        return ResponseEntity.ok(Map.of("success", true, "recommendations", recommendations));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(
            @PathVariable String id,
            @RequestBody FreelancerProfile updateFields,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }

        FreelancerProfile profile = freelancerProfileRepository.findById(id)
                .orElseGet(() -> freelancerProfileRepository.findByUserId(id).orElse(null));

        if (profile == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Profile not found"));
        }

        // Check ownership
        if (!profile.getUserId().equals(userPrincipal.getId())) {
            return ResponseEntity.status(430).body(Map.of("message", "Unauthorized to update this profile"));
        }

        if (updateFields.getTitle() != null) profile.setTitle(updateFields.getTitle());
        if (updateFields.getBio() != null) profile.setBio(updateFields.getBio());
        if (updateFields.getSkills() != null) profile.setSkills(updateFields.getSkills());
        if (updateFields.getHourlyRate() > 0) profile.setHourlyRate(updateFields.getHourlyRate());
        if (updateFields.getAvailability() != null) profile.setAvailability(updateFields.getAvailability());
        if (updateFields.getLocation() != null) profile.setLocation(updateFields.getLocation());
        if (updateFields.getExperience() != null) profile.setExperience(updateFields.getExperience());
        if (updateFields.getEducation() != null) profile.setEducation(updateFields.getEducation());
        if (updateFields.getCertifications() != null) profile.setCertifications(updateFields.getCertifications());
        if (updateFields.getPortfolio() != null) profile.setPortfolio(updateFields.getPortfolio());
        if (updateFields.getResume() != null) profile.setResume(updateFields.getResume());
        if (updateFields.getGithub() != null) profile.setGithub(updateFields.getGithub());
        if (updateFields.getLinkedin() != null) profile.setLinkedin(updateFields.getLinkedin());
        if (updateFields.getWebsite() != null) profile.setWebsite(updateFields.getWebsite());

        freelancerProfileRepository.save(profile);
        return ResponseEntity.ok(Map.of("success", true, "profile", profile));
    }

    @PostMapping("/{id}/portfolio")
    public ResponseEntity<?> addPortfolioItem(
            @PathVariable String id,
            @RequestBody FreelancerProfile.PortfolioItem item,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }

        FreelancerProfile profile = freelancerProfileRepository.findById(id)
                .orElseGet(() -> freelancerProfileRepository.findByUserId(id).orElse(null));

        if (profile == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Profile not found"));
        }

        if (!profile.getUserId().equals(userPrincipal.getId())) {
            return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        }

        List<FreelancerProfile.PortfolioItem> portfolio = profile.getPortfolio();
        portfolio.add(item);
        profile.setPortfolio(portfolio);

        freelancerProfileRepository.save(profile);
        return ResponseEntity.ok(Map.of("success", true, "portfolio", portfolio));
    }
}
