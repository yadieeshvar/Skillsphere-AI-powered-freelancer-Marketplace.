package com.skillsphere.controller;

import com.skillsphere.model.FreelancerProfile;
import com.skillsphere.model.User;
import com.skillsphere.repository.*;
import com.skillsphere.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final FreelancerProfileRepository freelancerProfileRepository;
    private final PaymentRepository paymentRepository;

    private boolean isAdmin(UserPrincipal p) {
        return p != null && "admin".equalsIgnoreCase(p.getRole());
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (!isAdmin(userPrincipal)) return ResponseEntity.status(403).build();

        long totalUsers = userRepository.count();
        long totalFreelancers = userRepository.findAll().stream().filter(u -> "freelancer".equals(u.getRole())).count();
        long totalClients = userRepository.findAll().stream().filter(u -> "client".equals(u.getRole())).count();
        long totalJobs = jobRepository.count();
        long activeJobs = jobRepository.findByStatus("open").size();
        long pendingApprovals = freelancerProfileRepository.findByIsApproved(false).size();
        double totalRevenue = paymentRepository.findAll().stream().mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0).sum();

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "totalFreelancers", totalFreelancers,
                "totalClients", totalClients,
                "totalJobs", totalJobs,
                "totalRevenue", totalRevenue,
                "activeJobs", activeJobs,
                "pendingApprovals", pendingApprovals
        ));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (!isAdmin(userPrincipal)) return ResponseEntity.status(403).build();

        List<User> users = userRepository.findAll();

        if (role != null && !role.isEmpty()) {
            users = users.stream().filter(u -> role.equalsIgnoreCase(u.getRole())).collect(Collectors.toList());
        }
        if (search != null && !search.isEmpty()) {
            String q = search.toLowerCase();
            users = users.stream().filter(u -> u.getName().toLowerCase().contains(q) || u.getEmail().toLowerCase().contains(q)).collect(Collectors.toList());
        }

        int total = users.size();
        int fromIndex = (page - 1) * limit;
        int toIndex = Math.min(fromIndex + limit, total);
        List<User> paginated = fromIndex < total ? users.subList(fromIndex, toIndex) : new ArrayList<>();

        return ResponseEntity.ok(Map.of("users", paginated, "pagination", Map.of("page", page, "limit", limit, "total", total)));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(@PathVariable String id, @RequestBody Map<String, Object> body, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (!isAdmin(userPrincipal)) return ResponseEntity.status(403).build();

        User user = userRepository.findById(id).orElse(null);
        if (user == null) return ResponseEntity.status(404).body(Map.of("message", "User not found"));

        if (body.containsKey("isActive")) {
            user.setActive((Boolean) body.get("isActive"));
        }
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("success", true, "user", user));
    }

    @PutMapping("/freelancers/{id}/approve")
    public ResponseEntity<?> approveFreelancer(@PathVariable String id, @RequestBody Map<String, Object> body, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (!isAdmin(userPrincipal)) return ResponseEntity.status(403).build();

        FreelancerProfile profile = freelancerProfileRepository.findById(id)
                .orElseGet(() -> freelancerProfileRepository.findByUserId(id).orElse(null));

        if (profile == null) return ResponseEntity.status(404).body(Map.of("message", "Freelancer not found"));

        boolean approved = body.containsKey("isApproved") && (Boolean) body.get("isApproved");
        profile.setApproved(approved);
        freelancerProfileRepository.save(profile);

        return ResponseEntity.ok(Map.of("success", true, "profile", profile));
    }
}
