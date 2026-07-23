package com.skillsphere.controller;

import com.skillsphere.dto.AuthDto;
import com.skillsphere.model.ClientProfile;
import com.skillsphere.model.FreelancerProfile;
import com.skillsphere.model.User;
import com.skillsphere.repository.ClientProfileRepository;
import com.skillsphere.repository.FreelancerProfileRepository;
import com.skillsphere.repository.UserRepository;
import com.skillsphere.security.JwtTokenProvider;
import com.skillsphere.security.UserPrincipal;
import com.skillsphere.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final FreelancerProfileRepository freelancerProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody AuthDto.RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail().toLowerCase()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("success", false, "message", "Email is already registered."));
        }

        String rawVerificationToken = UUID.randomUUID().toString().replace("-", "");

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : "freelancer")
                .isEmailVerified(false)
                .emailVerificationToken(rawVerificationToken)
                .emailVerificationExpires(LocalDateTime.now().plusHours(24))
                .build();

        userRepository.save(user);

        // Seed profile based on user role
        if ("freelancer".equalsIgnoreCase(user.getRole())) {
            List<FreelancerProfile.SkillItem> skillItems = new ArrayList<>();
            if (request.getSkills() != null) {
                for (String sk : request.getSkills()) {
                    skillItems.add(new FreelancerProfile.SkillItem(sk, "intermediate"));
                }
            }
            FreelancerProfile profile = FreelancerProfile.builder()
                    .userId(user.getId())
                    .title("Freelancer")
                    .skills(skillItems)
                    .hourlyRate(request.getHourlyRate() != null ? request.getHourlyRate() : 20.0)
                    .location(new FreelancerProfile.Location(request.getCity() != null ? request.getCity() : "Mumbai", "India", 19.076, 72.8777))
                    .isApproved(true) // Auto-approve for local test
                    .build();
            freelancerProfileRepository.save(profile);
        } else if ("client".equalsIgnoreCase(user.getRole())) {
            ClientProfile profile = ClientProfile.builder()
                    .userId(user.getId())
                    .companyName(request.getCompanyName() != null ? request.getCompanyName() : "Self-Employed")
                    .location(new ClientProfile.Location(request.getCity() != null ? request.getCity() : "Mumbai", "India"))
                    .isVerified(true)
                    .build();
            clientProfileRepository.save(profile);
        }

        emailService.sendVerificationEmail(user.getEmail(), rawVerificationToken);

        // Auto log in for convenient testing
        String token = tokenProvider.generateTokenFromUserIdAndRole(user.getId(), user.getRole(), user.getEmail());
        String refreshToken = UUID.randomUUID().toString();
        user.setRefreshTokens(Collections.singletonList(refreshToken));
        userRepository.save(user);

        AuthDto.UserResponse userResponse = AuthDto.UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .avatar(user.getAvatar())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(
                AuthDto.AuthResponse.builder()
                        .success(true)
                        .message("Registration successful. Please verify your email.")
                        .token(token)
                        .refreshToken(refreshToken)
                        .user(userResponse)
                        .build()
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody AuthDto.LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail().toLowerCase());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Invalid email or password"));
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("success", false, "message", "Invalid email or password"));
        }

        if (user.isTwoFactorEnabled()) {
            if (request.getTwoFactorToken() == null || request.getTwoFactorToken().isEmpty()) {
                return ResponseEntity.ok(Map.of("success", true, "requiresTwoFactor", true));
            }
            // Mock TOTP token verification (e.g. 123456 or matching the mock secret length)
            if (!"123456".equals(request.getTwoFactorToken())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("success", false, "message", "Invalid 2FA code"));
            }
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().toLowerCase(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = tokenProvider.generateToken(authentication);
        String refreshToken = UUID.randomUUID().toString();

        user.setLastLogin(LocalDateTime.now());
        List<String> tokens = user.getRefreshTokens();
        tokens.add(refreshToken);
        if (tokens.size() > 5) {
            tokens = tokens.subList(tokens.size() - 5, tokens.size());
        }
        user.setRefreshTokens(tokens);
        userRepository.save(user);

        AuthDto.UserResponse userResponse = AuthDto.UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .avatar(user.getAvatar())
                .build();

        return ResponseEntity.ok(
                AuthDto.AuthResponse.builder()
                        .success(true)
                        .token(token)
                        .refreshToken(refreshToken)
                        .user(userResponse)
                        .build()
        );
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(@RequestBody Map<String, String> body) {
        String reqRefreshToken = body.get("refreshToken");
        if (reqRefreshToken == null || reqRefreshToken.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Refresh token is required"));
        }

        List<User> users = userRepository.findAll();
        for (User user : users) {
            if (user.getRefreshTokens().contains(reqRefreshToken)) {
                String token = tokenProvider.generateTokenFromUserIdAndRole(user.getId(), user.getRole(), user.getEmail());
                return ResponseEntity.ok(Map.of("token", token, "accessToken", token));
            }
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid refresh token"));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal != null) {
            User user = userPrincipal.getUser();
            user.setRefreshTokens(new ArrayList<>());
            userRepository.save(user);
        }
        return ResponseEntity.ok(Map.of("success", true, "message", "Logged out successfully"));
    }

    @GetMapping("/verify-email/{token}")
    public ResponseEntity<?> verifyEmail(@PathVariable String token) {
        Optional<User> userOpt = userRepository.findByEmailVerificationToken(token);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", "Invalid or expired verification token"));
        }

        User user = userOpt.get();
        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);
        user.setEmailVerificationExpires(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("success", true, "message", "Email verified successfully."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody AuthDto.ForgotPasswordRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail().toLowerCase());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String token = UUID.randomUUID().toString().replace("-", "");
            user.setPasswordResetToken(token);
            user.setPasswordResetExpires(LocalDateTime.now().plusHours(1));
            userRepository.save(user);

            emailService.sendPasswordResetEmail(user.getEmail(), token);
        }
        // Always return success to prevent email enumeration
        return ResponseEntity.ok(Map.of("success", true, "message", "Password reset email sent."));
    }

    @PostMapping("/reset-password/{token}")
    public ResponseEntity<?> resetPassword(@PathVariable String token, @RequestBody AuthDto.ResetPasswordRequest request) {
        Optional<User> userOpt = userRepository.findByPasswordResetToken(token);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", "Invalid or expired reset token"));
        }

        User user = userOpt.get();
        if (user.getPasswordResetExpires().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", "Reset token has expired"));
        }

        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPasswordResetToken(null);
        user.setPasswordResetExpires(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("success", true, "message", "Password reset successful."));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authenticated"));
        }
        User user = userRepository.findById(userPrincipal.getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }

        Object profile = null;
        if ("freelancer".equals(user.getRole())) {
            profile = freelancerProfileRepository.findByUserId(user.getId()).orElse(null);
        } else if ("client".equals(user.getRole())) {
            profile = clientProfileRepository.findByUserId(user.getId()).orElse(null);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("user", user);
        response.put("profile", profile);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/2fa/setup")
    public ResponseEntity<?> setup2FA(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String secret = "JBSWY3DPEHPK3PXP"; // Mock secret
        String qrUrl = "https://chart.googleapis.com/chart?chs=200x200&chld=M|0&cht=qr&chl=otpauth://totp/SkillSphere:" + userPrincipal.getUsername() + "?secret=" + secret + "&issuer=SkillSphere";

        return ResponseEntity.ok(Map.of("secret", secret, "qrCodeUrl", qrUrl));
    }

    @PostMapping("/2fa/verify")
    public ResponseEntity<?> verify2FA(@AuthenticationPrincipal UserPrincipal userPrincipal, @RequestBody Map<String, String> body) {
        String code = body.get("code");
        if ("123456".equals(code)) {
            User user = userRepository.findById(userPrincipal.getId()).get();
            user.setTwoFactorEnabled(true);
            user.setTwoFactorSecret("JBSWY3DPEHPK3PXP");
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("success", true, "message", "2FA enabled successfully"));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", "Invalid verification code"));
    }

    @PostMapping("/2fa/disable")
    public ResponseEntity<?> disable2FA(@AuthenticationPrincipal UserPrincipal userPrincipal, @RequestBody Map<String, String> body) {
        String code = body.get("code");
        if ("123456".equals(code)) {
            User user = userRepository.findById(userPrincipal.getId()).get();
            user.setTwoFactorEnabled(false);
            user.setTwoFactorSecret(null);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("success", true, "message", "2FA disabled successfully"));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", "Invalid code"));
    }
}
