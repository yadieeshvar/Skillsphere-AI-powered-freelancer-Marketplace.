package com.skillsphere.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public class AuthDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        private String email;
        private String password;
        private String twoFactorToken;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RegisterRequest {
        private String name;
        private String email;
        private String password;
        private String role; // "client" | "freelancer"
        private List<String> skills; // freelancer only
        private Double hourlyRate;   // freelancer only
        private String city;
        private String companyName;  // client only
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuthResponse {
        private boolean success;
        private String message;
        private UserResponse user;
        private String token; // Access Token
        private String refreshToken;
        private boolean require2FA;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UserResponse {
        private String id;
        private String name;
        private String email;
        private String role;
        private String avatar;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ForgotPasswordRequest {
        private String email;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResetPasswordRequest {
        private String password;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Verify2FaRequest {
        private String code;
    }
}
