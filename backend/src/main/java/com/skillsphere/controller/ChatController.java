package com.skillsphere.controller;

import com.skillsphere.model.Conversation;
import com.skillsphere.model.Message;
import com.skillsphere.repository.ConversationRepository;
import com.skillsphere.repository.MessageRepository;
import com.skillsphere.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;

    @GetMapping("/conversations")
    public ResponseEntity<?> getConversations(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();

        List<Conversation> conversations = conversationRepository.findByParticipantsContaining(userPrincipal.getId());
        conversations.sort((a, b) -> {
            if (a.getUpdatedAt() != null && b.getUpdatedAt() != null) return b.getUpdatedAt().compareTo(a.getUpdatedAt());
            return 0;
        });

        return ResponseEntity.ok(Map.of("success", true, "conversations", conversations));
    }

    @PostMapping("/conversations")
    public ResponseEntity<?> startConversation(@RequestBody Map<String, String> body, @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) return ResponseEntity.status(401).build();

        String participantId = body.get("participantId");
        String jobId = body.get("jobId");

        // Check if conversation already exists
        List<Conversation> existing = conversationRepository.findByParticipantsContaining(userPrincipal.getId());
        Optional<Conversation> existingConvo = existing.stream()
                .filter(c -> c.getParticipants().contains(participantId))
                .findFirst();

        if (existingConvo.isPresent()) {
            return ResponseEntity.ok(Map.of("success", true, "conversation", existingConvo.get()));
        }

        Map<String, Integer> unreadCount = new HashMap<>();
        unreadCount.put(userPrincipal.getId(), 0);
        unreadCount.put(participantId, 0);

        Conversation conversation = Conversation.builder()
                .participants(Arrays.asList(userPrincipal.getId(), participantId))
                .jobId(jobId)
                .unreadCount(unreadCount)
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        conversationRepository.save(conversation);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "conversation", conversation));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<?> getMessages(
            @PathVariable String id,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "50") int limit,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) return ResponseEntity.status(401).build();

        List<Message> messages = messageRepository.findByConversationId(id);
        messages.sort(Comparator.comparing(Message::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())));

        int total = messages.size();
        int fromIndex = Math.max(0, total - (page * limit));
        int toIndex = total;
        List<Message> paginated = messages.subList(fromIndex, toIndex);

        return ResponseEntity.ok(Map.of("success", true, "messages", paginated, "pagination", Map.of("page", page, "limit", limit, "total", total)));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<?> sendMessage(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        if (userPrincipal == null) return ResponseEntity.status(401).build();

        Message message = Message.builder()
                .conversationId(id)
                .senderId(userPrincipal.getId())
                .content(body.get("content"))
                .type(body.getOrDefault("type", "text"))
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        messageRepository.save(message);

        // Update conversation last message
        Conversation convo = conversationRepository.findById(id).orElse(null);
        if (convo != null) {
            convo.setLastMessageId(message.getId());
            convo.setUpdatedAt(LocalDateTime.now());
            conversationRepository.save(convo);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "message", message));
    }
}
