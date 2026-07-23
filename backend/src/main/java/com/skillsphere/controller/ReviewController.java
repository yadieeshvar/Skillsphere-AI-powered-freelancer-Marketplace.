package com.skillsphere.controller;

import com.skillsphere.model.Review;
import com.skillsphere.repository.ReviewRepository;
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
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository reviewRepository;

    @GetMapping("/freelancer/{id}")
    public ResponseEntity<?> getFreelancerReviews(
            @PathVariable String id,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {

        List<Review> reviews = reviewRepository.findByRevieweeId(id);
        double avgRating = reviews.stream().mapToDouble(r -> r.getRating() != null ? r.getRating() : 0.0).average().orElse(0.0);

        // Rating breakdown
        Map<String, Long> breakdown = new LinkedHashMap<>();
        for (int i = 5; i >= 1; i--) {
            final int star = i;
            breakdown.put(String.valueOf(i), reviews.stream().filter(r -> r.getRating() != null && r.getRating().intValue() == star).count());
        }

        int total = reviews.size();
        int fromIndex = (page - 1) * limit;
        int toIndex = Math.min(fromIndex + limit, total);
        List<Review> paginated = fromIndex < total ? reviews.subList(fromIndex, toIndex) : new ArrayList<>();

        return ResponseEntity.ok(Map.of(
                "reviews", paginated,
                "averageRating", Math.round(avgRating * 10.0) / 10.0,
                "ratingBreakdown", breakdown,
                "pagination", Map.of("page", page, "limit", limit, "total", total)
        ));
    }

    @PostMapping
    public ResponseEntity<?> createReview(@RequestBody Review req, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();

        Review review = Review.builder()
                .reviewerId(userPrincipal.getId())
                .revieweeId(req.getRevieweeId())
                .jobId(req.getJobId())
                .rating(req.getRating())
                .comment(req.getComment())
                .pros(req.getPros() != null ? req.getPros() : new ArrayList<>())
                .cons(req.getCons() != null ? req.getCons() : new ArrayList<>())
                .type(req.getType())
                .isPublic(true)
                .createdAt(LocalDateTime.now())
                .build();

        reviewRepository.save(review);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "review", review));
    }
}
