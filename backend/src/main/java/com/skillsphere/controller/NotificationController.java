package com.skillsphere.controller;

import com.skillsphere.model.Notification;
import com.skillsphere.repository.NotificationRepository;
import com.skillsphere.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;

    @GetMapping
    public ResponseEntity<?> getNotifications(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) return ResponseEntity.status(401).build();

        List<Notification> notifications = unreadOnly
                ? notificationRepository.findByUserIdAndIsRead(userPrincipal.getId(), false)
                : notificationRepository.findByUserId(userPrincipal.getId());

        notifications.sort((a, b) -> {
            if (a.getCreatedAt() != null && b.getCreatedAt() != null) return b.getCreatedAt().compareTo(a.getCreatedAt());
            return 0;
        });

        long unreadCount = notificationRepository.findByUserIdAndIsRead(userPrincipal.getId(), false).size();

        int total = notifications.size();
        int fromIndex = (page - 1) * limit;
        int toIndex = Math.min(fromIndex + limit, total);
        List<Notification> paginated = fromIndex < total ? notifications.subList(fromIndex, toIndex) : new ArrayList<>();

        return ResponseEntity.ok(Map.of("notifications", paginated, "unreadCount", unreadCount));
    }

    @PutMapping("/read-all")
    public ResponseEntity<?> markAllRead(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();

        List<Notification> unread = notificationRepository.findByUserIdAndIsRead(userPrincipal.getId(), false);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);

        return ResponseEntity.ok(Map.of("success", true, "message", "All notifications marked as read"));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable String id, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();

        Notification notification = notificationRepository.findById(id).orElse(null);
        if (notification == null) return ResponseEntity.status(404).body(Map.of("message", "Notification not found"));

        notification.setRead(true);
        notificationRepository.save(notification);

        return ResponseEntity.ok(Map.of("success", true));
    }
}
