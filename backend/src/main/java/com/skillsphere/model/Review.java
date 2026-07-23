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
@Document(collection = "reviews")
public class Review {

    @Id
    private String id;

    private String reviewerId; // Reference to User.id
    private String revieweeId; // Reference to User.id
    private String jobId; // Reference to Job.id

    private Double rating; // 1-5 stars
    private String comment;

    @Builder.Default
    private List<String> pros = new ArrayList<>();

    @Builder.Default
    private List<String> cons = new ArrayList<>();

    private String type; // "client-to-freelancer" | "freelancer-to-client"

    @Builder.Default
    private boolean isPublic = true;

    private String response;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
