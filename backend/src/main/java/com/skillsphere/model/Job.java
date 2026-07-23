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
@Document(collection = "jobs")
public class Job {

    @Id
    private String id;

    private String clientId; // Reference to User.id

    private String title;
    private String description;
    private String categoryId; // Reference to Category.id

    @Builder.Default
    private List<String> skills = new ArrayList<>();

    private Budget budget;
    private Location location;

    private LocalDateTime deadline;

    @Builder.Default
    private String status = "open"; // "open" | "in-progress" | "completed" | "cancelled"

    private String hiredFreelancerId; // Reference to User.id
    private String experienceLevel; // "entry" | "intermediate" | "expert"

    @Builder.Default
    private List<String> attachments = new ArrayList<>();

    @Builder.Default
    private int views = 0;

    @Builder.Default
    private List<String> savedBy = new ArrayList<>(); // List of User.id

    @Builder.Default
    private int applicantCount = 0;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Budget {
        private Double min;
        private Double max;
        private String type; // "fixed" | "hourly"
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Location {
        private String city;
        private String country;
        private Double lat;
        private Double lng;
        @Builder.Default
        private boolean isRemote = false;
    }
}
