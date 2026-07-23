package com.skillsphere.controller;

import com.skillsphere.model.*;
import com.skillsphere.repository.*;
import com.skillsphere.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final PaymentRepository paymentRepository;
    private final ApplicationRepository applicationRepository;
    private final SkillRepository skillRepository;

    @GetMapping("/top-skills")
    public ResponseEntity<?> getTopSkills() {
        Map<String, Long> skillCounts = new LinkedHashMap<>();
        List<Job> jobs = jobRepository.findAll();
        jobs.forEach(j -> j.getSkills().forEach(skill ->
                skillCounts.merge(skill, 1L, Long::sum)));

        List<Map<String, Object>> skills = skillCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .map(e -> Map.<String, Object>of("name", e.getKey(), "count", e.getValue()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("skills", skills));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getUserGrowth(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        // Generate mock monthly data
        List<Map<String, Object>> data = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        Random rnd = new Random(42);
        for (int i = 11; i >= 0; i--) {
            LocalDateTime month = now.minusMonths(i);
            data.add(Map.of(
                    "month", month.getMonth().name().substring(0, 3) + " " + month.getYear(),
                    "clients", 10 + rnd.nextInt(30),
                    "freelancers", 20 + rnd.nextInt(60)
            ));
        }
        return ResponseEntity.ok(Map.of("data", data));
    }

    @GetMapping("/revenue")
    public ResponseEntity<?> getRevenue(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<Map<String, Object>> data = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        Random rnd = new Random(99);
        double totalRevenue = 0;
        for (int i = 11; i >= 0; i--) {
            LocalDateTime month = now.minusMonths(i);
            double amount = 5000 + rnd.nextInt(20000);
            totalRevenue += amount;
            data.add(Map.of(
                    "month", month.getMonth().name().substring(0, 3) + " " + month.getYear(),
                    "amount", amount
            ));
        }
        return ResponseEntity.ok(Map.of("data", data, "totalRevenue", totalRevenue));
    }

    @GetMapping("/overview")
    public ResponseEntity<?> getOverview(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();
        long totalUsers = userRepository.count();
        long totalJobs = jobRepository.count();
        long openJobs = jobRepository.findByStatus("open").size();

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "totalJobs", totalJobs,
                "openJobs", openJobs
        ));
    }
}
