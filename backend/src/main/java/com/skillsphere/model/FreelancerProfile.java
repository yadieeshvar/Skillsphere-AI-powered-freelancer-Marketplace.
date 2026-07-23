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
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "freelancer_profiles")
public class FreelancerProfile {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId; // Reference to User.id

    private String title;
    private String bio;

    @Builder.Default
    private List<SkillItem> skills = new ArrayList<>();

    @Builder.Default
    private double hourlyRate = 0.0;

    @Builder.Default
    private String availability = "available"; // "available" | "busy" | "unavailable"

    private Location location;

    @Builder.Default
    private List<Experience> experience = new ArrayList<>();

    @Builder.Default
    private List<Education> education = new ArrayList<>();

    @Builder.Default
    private List<Certification> certifications = new ArrayList<>();

    @Builder.Default
    private List<PortfolioItem> portfolio = new ArrayList<>();

    private String resume;
    private String github;
    private String linkedin;
    private String website;

    @Builder.Default
    private int completedProjects = 0;

    @Builder.Default
    private double totalEarnings = 0.0;

    @Builder.Default
    private int onTimeDelivery = 100; // percentage

    @Builder.Default
    private int responseTime = 24; // hours

    @Builder.Default
    private double reputationScore = 0.0;

    @Builder.Default
    private String badge = "none"; // "none" | "bronze" | "silver" | "gold" | "diamond"

    @Builder.Default
    private boolean isApproved = false;

    @Builder.Default
    private List<String> languages = new ArrayList<>();

    @Builder.Default
    private List<String> categories = new ArrayList<>();

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // Nested classes
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillItem {
        private String name;
        private String level; // "beginner" | "intermediate" | "expert"
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Location {
        private String city;
        private String country;
        private Double lat;
        private Double lng;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Experience {
        private String company;
        private String role;
        private LocalDateTime from;
        private LocalDateTime to;
        private String description;
        private boolean current;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Education {
        private String school;
        private String degree;
        private String field;
        private LocalDateTime from;
        private LocalDateTime to;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Certification {
        private String name;
        private String issuer;
        private LocalDateTime date;
        private String url;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PortfolioItem {
        private String title;
        private String description;
        private String url;
        private String image;
        private String type; // "web" | "mobile" | "design" | "other"
    }
}
