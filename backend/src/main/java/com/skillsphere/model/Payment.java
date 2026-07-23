package com.skillsphere.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "payments")
public class Payment {

    @Id
    private String id;

    private String milestoneId; // Reference to Milestone.id
    private String clientId; // Reference to User.id
    private String freelancerId; // Reference to User.id

    private Double amount;

    @Builder.Default
    private String status = "pending"; // "pending" | "processing" | "completed" | "failed" | "refunded"

    @Indexed(unique = true)
    private String transactionId;

    @Builder.Default
    private String method = "simulated";

    @Builder.Default
    private Map<String, Object> metadata = new HashMap<>();

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
