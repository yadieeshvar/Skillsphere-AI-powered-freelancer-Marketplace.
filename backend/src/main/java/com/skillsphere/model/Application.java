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
@Document(collection = "applications")
public class Application {

    @Id
    private String id;

    private String jobId; // Reference to Job.id
    private String freelancerId; // Reference to User.id

    private String coverLetter;
    private Double proposedRate;
    private String estimatedDuration;

    @Builder.Default
    private String status = "pending"; // "pending" | "accepted" | "rejected" | "withdrawn"

    private Double aiMatchScore;

    @Builder.Default
    private List<String> attachments = new ArrayList<>();

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
