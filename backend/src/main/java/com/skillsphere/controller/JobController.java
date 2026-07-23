package com.skillsphere.controller;

import com.skillsphere.model.ClientProfile;
import com.skillsphere.model.Job;
import com.skillsphere.model.User;
import com.skillsphere.repository.ApplicationRepository;
import com.skillsphere.repository.ClientProfileRepository;
import com.skillsphere.repository.JobRepository;
import com.skillsphere.repository.UserRepository;
import com.skillsphere.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final ApplicationRepository applicationRepository;

    @GetMapping
    public ResponseEntity<?> listJobs(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String skills,
            @RequestParam(required = false) Double minBudget,
            @RequestParam(required = false) Double maxBudget,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Boolean isRemote,
            @RequestParam(defaultValue = "open") String status,
            @RequestParam(required = false) String experienceLevel,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sort) {

        List<Job> jobs = jobRepository.findAll();

        // Filters in memory
        if (status != null && !status.isEmpty()) {
            jobs = jobs.stream()
                    .filter(j -> status.equalsIgnoreCase(j.getStatus()))
                    .collect(Collectors.toList());
        }

        if (category != null && !category.isEmpty()) {
            jobs = jobs.stream()
                    .filter(j -> category.equals(j.getCategoryId()))
                    .collect(Collectors.toList());
        }

        if (skills != null && !skills.isEmpty()) {
            List<String> requiredSkills = Arrays.stream(skills.split(","))
                    .map(String::toLowerCase)
                    .map(String::trim)
                    .toList();
            jobs = jobs.stream()
                    .filter(j -> j.getSkills().stream()
                            .map(String::toLowerCase)
                            .anyMatch(requiredSkills::contains))
                    .collect(Collectors.toList());
        }

        if (minBudget != null) {
            jobs = jobs.stream()
                    .filter(j -> j.getBudget() != null && j.getBudget().getMin() != null && j.getBudget().getMin() >= minBudget)
                    .collect(Collectors.toList());
        }

        if (maxBudget != null) {
            jobs = jobs.stream()
                    .filter(j -> j.getBudget() != null && j.getBudget().getMax() != null && j.getBudget().getMax() <= maxBudget)
                    .collect(Collectors.toList());
        }

        if (isRemote != null) {
            jobs = jobs.stream()
                    .filter(j -> j.getLocation() != null && j.getLocation().isRemote() == isRemote)
                    .collect(Collectors.toList());
        }

        if (location != null && !location.isEmpty()) {
            String locLower = location.toLowerCase().trim();
            jobs = jobs.stream()
                    .filter(j -> j.getLocation() != null && j.getLocation().getCity() != null &&
                            j.getLocation().getCity().toLowerCase().contains(locLower))
                    .collect(Collectors.toList());
        }

        if (experienceLevel != null && !experienceLevel.isEmpty()) {
            jobs = jobs.stream()
                    .filter(j -> experienceLevel.equalsIgnoreCase(j.getExperienceLevel()))
                    .collect(Collectors.toList());
        }

        if (search != null && !search.isEmpty()) {
            String query = search.toLowerCase().trim();
            jobs = jobs.stream()
                    .filter(j -> j.getTitle().toLowerCase().contains(query) || j.getDescription().toLowerCase().contains(query))
                    .collect(Collectors.toList());
        }

        // Sorting
        if ("oldest".equalsIgnoreCase(sort)) {
            jobs.sort(Comparator.comparing(Job::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())));
        } else {
            // Default newest
            jobs.sort((a, b) -> {
                if (a.getCreatedAt() != null && b.getCreatedAt() != null) {
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                }
                return 0;
            });
        }

        int total = jobs.size();
        int pages = (int) Math.ceil((double) total / limit);
        int fromIndex = (page - 1) * limit;
        int toIndex = Math.min(fromIndex + limit, total);

        List<Job> paginatedJobs = new ArrayList<>();
        if (fromIndex < total) {
            paginatedJobs = jobs.subList(fromIndex, toIndex);
        }

        // Populate client info
        List<Map<String, Object>> responseJobs = new ArrayList<>();
        for (Job j : paginatedJobs) {
            Map<String, Object> item = new HashMap<>();
            item.put("job", j);
            User client = userRepository.findById(j.getClientId()).orElse(null);
            if (client != null) {
                item.put("client", Map.of("id", client.getId(), "name", client.getName(), "avatar", client.getAvatar()));
            }
            responseJobs.add(item);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("jobs", responseJobs);
        response.put("pagination", Map.of("page", page, "limit", limit, "total", total, "pages", pages));

        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<?> createJob(@RequestBody Job jobRequest, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null || !"client".equalsIgnoreCase(userPrincipal.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Only clients can post jobs"));
        }

        Job job = Job.builder()
                .clientId(userPrincipal.getId())
                .title(jobRequest.getTitle())
                .description(jobRequest.getDescription())
                .categoryId(jobRequest.getCategoryId())
                .skills(jobRequest.getSkills() != null ? jobRequest.getSkills() : new ArrayList<>())
                .budget(jobRequest.getBudget())
                .location(jobRequest.getLocation())
                .deadline(jobRequest.getDeadline())
                .experienceLevel(jobRequest.getExperienceLevel())
                .status("open")
                .createdAt(LocalDateTime.now())
                .build();

        jobRepository.save(job);

        // Update Client profile count
        ClientProfile clientProfile = clientProfileRepository.findByUserId(userPrincipal.getId()).orElse(null);
        if (clientProfile != null) {
            clientProfile.setTotalJobsPosted(clientProfile.getTotalJobsPosted() + 1);
            clientProfileRepository.save(clientProfile);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "job", job));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getJob(@PathVariable String id, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Job not found"));
        }

        // Increment views
        job.setViews(job.getViews() + 1);
        jobRepository.save(job);

        User client = userRepository.findById(job.getClientId()).orElse(null);
        Map<String, Object> clientMap = new HashMap<>();
        if (client != null) {
            clientMap.put("id", client.getId());
            clientMap.put("name", client.getName());
            clientMap.put("avatar", client.getAvatar());
            ClientProfile cp = clientProfileRepository.findByUserId(client.getId()).orElse(null);
            if (cp != null) {
                clientMap.put("companyName", cp.getCompanyName());
                clientMap.put("isVerified", cp.isVerified());
            }
        }

        boolean isSaved = false;
        boolean hasApplied = false;

        if (userPrincipal != null) {
            isSaved = job.getSavedBy().contains(userPrincipal.getId());
            hasApplied = applicationRepository.findByJobIdAndFreelancerId(job.getId(), userPrincipal.getId()).isPresent();
        }

        Map<String, Object> response = new HashMap<>();
        response.put("job", job);
        response.put("client", clientMap);
        response.put("isSaved", isSaved);
        response.put("hasApplied", hasApplied);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/hire/{freelancerId}")
    public ResponseEntity<?> hireFreelancer(
            @PathVariable String id,
            @PathVariable String freelancerId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }

        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Job not found"));
        }

        if (!job.getClientId().equals(userPrincipal.getId())) {
            return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        }

        job.setHiredFreelancerId(freelancerId);
        job.setStatus("in-progress");
        jobRepository.save(job);

        return ResponseEntity.ok(Map.of("success", true, "message", "Freelancer hired successfully"));
    }

    @PostMapping("/{id}/save")
    public ResponseEntity<?> toggleSaveJob(@PathVariable String id, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }

        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Job not found"));
        }

        List<String> savedBy = job.getSavedBy();
        boolean isSaved;
        if (savedBy.contains(userPrincipal.getId())) {
            savedBy.remove(userPrincipal.getId());
            isSaved = false;
        } else {
            savedBy.add(userPrincipal.getId());
            isSaved = true;
        }
        job.setSavedBy(savedBy);
        jobRepository.save(job);

        return ResponseEntity.ok(Map.of("success", true, "isSaved", isSaved));
    }
}
