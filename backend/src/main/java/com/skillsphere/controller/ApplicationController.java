package com.skillsphere.controller;

import com.skillsphere.model.Application;
import com.skillsphere.model.FreelancerProfile;
import com.skillsphere.model.Job;
import com.skillsphere.model.Notification;
import com.skillsphere.repository.*;
import com.skillsphere.security.UserPrincipal;
import com.skillsphere.service.AiMatchingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final FreelancerProfileRepository freelancerProfileRepository;
    private final NotificationRepository notificationRepository;
    private final AiMatchingService aiMatchingService;

    @GetMapping
    public ResponseEntity<?> getApplications(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) return ResponseEntity.status(401).build();

        List<Application> applications;

        if ("freelancer".equalsIgnoreCase(userPrincipal.getRole())) {
            applications = applicationRepository.findByFreelancerId(userPrincipal.getId());
        } else {
            // For clients, get all applications for their jobs
            List<Job> myJobs = jobRepository.findByClientId(userPrincipal.getId());
            List<String> jobIds = myJobs.stream().map(Job::getId).collect(Collectors.toList());
            applications = applicationRepository.findAll().stream()
                    .filter(a -> jobIds.contains(a.getJobId()))
                    .collect(Collectors.toList());
        }

        if (status != null && !status.isEmpty()) {
            applications = applications.stream()
                    .filter(a -> status.equalsIgnoreCase(a.getStatus()))
                    .collect(Collectors.toList());
        }

        int total = applications.size();
        int fromIndex = (page - 1) * limit;
        int toIndex = Math.min(fromIndex + limit, total);
        List<Application> paginated = fromIndex < total ? applications.subList(fromIndex, toIndex) : new ArrayList<>();

        return ResponseEntity.ok(Map.of(
                "success", true,
                "applications", paginated,
                "pagination", Map.of("page", page, "limit", limit, "total", total)
        ));
    }

    @PostMapping
    public ResponseEntity<?> applyToJob(@RequestBody Application req, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null || !"freelancer".equalsIgnoreCase(userPrincipal.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Only freelancers can apply"));
        }

        // Check for duplicate
        if (applicationRepository.findByJobIdAndFreelancerId(req.getJobId(), userPrincipal.getId()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "You have already applied to this job"));
        }

        Job job = jobRepository.findById(req.getJobId()).orElse(null);
        if (job == null) return ResponseEntity.status(404).body(Map.of("message", "Job not found"));

        // Compute AI match score
        double aiScore = 50.0;
        FreelancerProfile fProfile = freelancerProfileRepository.findByUserId(userPrincipal.getId()).orElse(null);
        if (fProfile != null) {
            AiMatchingService.MatchResult match = aiMatchingService.computeMatchScore(fProfile, job);
            aiScore = match.getScore();
        }

        Application application = Application.builder()
                .jobId(req.getJobId())
                .freelancerId(userPrincipal.getId())
                .coverLetter(req.getCoverLetter())
                .proposedRate(req.getProposedRate())
                .estimatedDuration(req.getEstimatedDuration())
                .status("pending")
                .aiMatchScore(aiScore)
                .createdAt(LocalDateTime.now())
                .build();

        applicationRepository.save(application);

        // Update job applicant count
        job.setApplicantCount(job.getApplicantCount() + 1);
        jobRepository.save(job);

        // Notify client
        Notification notification = Notification.builder()
                .userId(job.getClientId())
                .type("application_received")
                .title("New Application Received")
                .message("A freelancer has applied to your job: " + job.getTitle())
                .link("/applications")
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "application", application));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) return ResponseEntity.status(401).build();

        Application application = applicationRepository.findById(id).orElse(null);
        if (application == null) return ResponseEntity.status(404).body(Map.of("message", "Application not found"));

        String newStatus = body.get("status");
        application.setStatus(newStatus);
        applicationRepository.save(application);

        // Notify freelancer
        String notifType = "accepted".equalsIgnoreCase(newStatus) ? "job_accepted" : "application_rejected";
        String notifTitle = "accepted".equalsIgnoreCase(newStatus) ? "Application Accepted!" : "Application Update";
        String notifMessage = "accepted".equalsIgnoreCase(newStatus)
                ? "Congratulations! Your application has been accepted."
                : "Your application status has been updated to: " + newStatus;

        Notification notification = Notification.builder()
                .userId(application.getFreelancerId())
                .type(notifType)
                .title(notifTitle)
                .message(notifMessage)
                .link("/applications")
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return ResponseEntity.ok(Map.of("success", true, "application", application));
    }
}
