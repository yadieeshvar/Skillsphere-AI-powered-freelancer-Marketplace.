package com.skillsphere.controller;

import com.skillsphere.model.User;
import com.skillsphere.repository.UserRepository;
import com.skillsphere.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @PutMapping("/me")
    public ResponseEntity<?> updateMe(@AuthenticationPrincipal UserPrincipal userPrincipal, @RequestBody Map<String, String> body) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Not authenticated"));
        }

        User user = userRepository.findById(userPrincipal.getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found"));
        }

        if (body.containsKey("name")) {
            user.setName(body.get("name"));
        }
        if (body.containsKey("avatar")) {
            user.setAvatar(body.get("avatar"));
        }

        userRepository.save(user);
        return ResponseEntity.ok(Map.of("success", true, "user", user));
    }
}
