package com.skillsphere.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendVerificationEmail(String email, String token) {
        String subject = "Verify your SkillSphere Account";
        String verificationUrl = "http://localhost:3000/verify-email/" + token;
        String message = "Welcome to SkillSphere! Please click the link to verify your account: " + verificationUrl;

        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo(email);
            mailMessage.setSubject(subject);
            mailMessage.setText(message);
            mailMessage.setFrom("no-reply@skillsphere.com");
            mailSender.send(mailMessage);
            log.info("Verification email sent to {}", email);
        } catch (Exception e) {
            log.warn("Failed to send email via SMTP. Logging verification URL to console:\n" +
                    "============================================================\n" +
                    ">>> VERIFICATION LINK for {}: {}\n" +
                    "============================================================", email, verificationUrl);
        }
    }

    public void sendPasswordResetEmail(String email, String token) {
        String subject = "SkillSphere Password Reset Request";
        String resetUrl = "http://localhost:3000/reset-password/" + token;
        String message = "You requested a password reset. Please click the link to reset your password: " + resetUrl;

        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo(email);
            mailMessage.setSubject(subject);
            mailMessage.setText(message);
            mailMessage.setFrom("no-reply@skillsphere.com");
            mailSender.send(mailMessage);
            log.info("Password reset email sent to {}", email);
        } catch (Exception e) {
            log.warn("Failed to send email via SMTP. Logging password reset URL to console:\n" +
                    "============================================================\n" +
                    ">>> RESET LINK for {}: {}\n" +
                    "============================================================", email, resetUrl);
        }
    }
}
