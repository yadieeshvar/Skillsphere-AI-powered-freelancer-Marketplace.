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

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "client_profiles")
public class ClientProfile {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId; // Reference to User.id

    private String companyName;
    private String companySize; // "1-10" | "11-50" | "51-200" | "201-500" | "500+"
    private String industry;
    private String bio;

    private Location location;

    private String website;

    @Builder.Default
    private int totalJobsPosted = 0;

    @Builder.Default
    private double totalSpent = 0.0;

    @Builder.Default
    private boolean isVerified = false;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Location {
        private String city;
        private String country;
    }
}
