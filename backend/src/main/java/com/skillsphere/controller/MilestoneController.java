package com.skillsphere.controller;

import com.skillsphere.model.Milestone;
import com.skillsphere.model.Notification;
import com.skillsphere.model.Payment;
import com.skillsphere.repository.MilestoneRepository;
import com.skillsphere.repository.NotificationRepository;
import com.skillsphere.repository.PaymentRepository;
import com.skillsphere.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/milestones")
@RequiredArgsConstructor
public class MilestoneController {

    private final MilestoneRepository milestoneRepository;
    private final NotificationRepository notificationRepository;
    private final PaymentRepository paymentRepository;

    @GetMapping("/job/{jobId}")
    public ResponseEntity<?> getMilestonesForJob(@PathVariable String jobId, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();

        List<Milestone> milestones = milestoneRepository.findByJobId(jobId);
        double totalAmount = milestones.stream().mapToDouble(m -> m.getAmount() != null ? m.getAmount() : 0.0).sum();
        double paidAmount = milestones.stream()
                .filter(m -> "paid".equalsIgnoreCase(m.getStatus()))
                .mapToDouble(m -> m.getAmount() != null ? m.getAmount() : 0.0).sum();

        return ResponseEntity.ok(Map.of("milestones", milestones, "totalAmount", totalAmount, "paidAmount", paidAmount));
    }

    @PostMapping
    public ResponseEntity<?> createMilestone(@RequestBody Milestone req, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null || !"client".equalsIgnoreCase(userPrincipal.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Only clients can create milestones"));
        }

        Milestone milestone = Milestone.builder()
                .jobId(req.getJobId())
                .clientId(userPrincipal.getId())
                .freelancerId(req.getFreelancerId())
                .title(req.getTitle())
                .description(req.getDescription())
                .amount(req.getAmount())
                .deadline(req.getDeadline())
                .status("pending")
                .build();

        milestoneRepository.save(milestone);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "milestone", milestone));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<?> submitWork(@PathVariable String id, @RequestBody Map<String, String> body, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();

        Milestone milestone = milestoneRepository.findById(id).orElse(null);
        if (milestone == null) return ResponseEntity.status(404).body(Map.of("message", "Milestone not found"));

        if (!milestone.getFreelancerId().equals(userPrincipal.getId())) {
            return ResponseEntity.status(403).body(Map.of("message", "Unauthorized"));
        }

        Milestone.Submission submission = new Milestone.Submission(body.get("description"), new ArrayList<>(), LocalDateTime.now());
        milestone.setSubmission(submission);
        milestone.setStatus("submitted");
        milestoneRepository.save(milestone);

        // Notify client
        Notification notification = Notification.builder()
                .userId(milestone.getClientId())
                .type("milestone_approved")
                .title("Milestone Work Submitted")
                .message("A freelancer has submitted work for: " + milestone.getTitle())
                .link("/milestones")
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return ResponseEntity.ok(Map.of("success", true, "milestone", milestone));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveMilestone(@PathVariable String id, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null || !"client".equalsIgnoreCase(userPrincipal.getRole())) {
            return ResponseEntity.status(403).body(Map.of("message", "Only clients can approve milestones"));
        }

        Milestone milestone = milestoneRepository.findById(id).orElse(null);
        if (milestone == null) return ResponseEntity.status(404).body(Map.of("message", "Milestone not found"));

        milestone.setStatus("paid");
        milestone.setApprovedAt(LocalDateTime.now());
        milestone.setPaidAt(LocalDateTime.now());
        milestoneRepository.save(milestone);

        // Create simulated payment
        Payment payment = Payment.builder()
                .milestoneId(milestone.getId())
                .clientId(milestone.getClientId())
                .freelancerId(milestone.getFreelancerId())
                .amount(milestone.getAmount())
                .status("completed")
                .transactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .method("simulated")
                .build();
        paymentRepository.save(payment);

        // Notify freelancer
        Notification notification = Notification.builder()
                .userId(milestone.getFreelancerId())
                .type("payment_released")
                .title("Payment Released!")
                .message("Payment of $" + milestone.getAmount() + " released for: " + milestone.getTitle())
                .link("/milestones")
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return ResponseEntity.ok(Map.of("success", true, "message", "Milestone approved and payment released", "payment", payment));
    }
}
