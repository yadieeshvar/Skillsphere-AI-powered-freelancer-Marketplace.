package com.skillsphere.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "milestones")
public class Milestone {

    @Id
    private String id;

    private String jobId; // Reference to Job.id
    private String clientId; // Reference to User.id
    private String freelancerId; // Reference to User.id

    private String title;
    private String description;
    private Double amount;
    private LocalDateTime deadline;

    @Builder.Default
    private String status = "pending"; // "pending" | "in-progress" | "submitted" | "approved" | "rejected" | "paid"

    private Submission submission;

    private LocalDateTime approvedAt;
    private LocalDateTime paidAt;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Submission {
        private String description;
        @Builder.Default
        private List<String> attachments = new ArrayList<>();
        private LocalDateTime submittedAt;
    }
}
