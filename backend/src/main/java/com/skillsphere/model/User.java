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
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;

    private String role; // "client" | "freelancer" | "admin"

    @Builder.Default
    private String avatar = "";

    @Indexed(sparse = true)
    private String googleId;

    @Builder.Default
    private boolean isEmailVerified = false;

    private String emailVerificationToken;
    private LocalDateTime emailVerificationExpires;

    private String passwordResetToken;
    private LocalDateTime passwordResetExpires;

    @Builder.Default
    private List<String> refreshTokens = new ArrayList<>();

    private String twoFactorSecret;

    @Builder.Default
    private boolean isTwoFactorEnabled = false;

    private LocalDateTime lastLogin;

    @Builder.Default
    private boolean isActive = true;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
