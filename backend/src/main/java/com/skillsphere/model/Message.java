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
@Document(collection = "messages")
public class Message {

    @Id
    private String id;

    private String conversationId; // Reference to Conversation.id
    private String senderId; // Reference to User.id
    private String content;

    @Builder.Default
    private String type = "text"; // "text" | "image" | "file" | "emoji"

    @Builder.Default
    private List<Attachment> attachments = new ArrayList<>();

    @Builder.Default
    private List<ReadInfo> readBy = new ArrayList<>();

    @Builder.Default
    private boolean isEdited = false;

    private LocalDateTime editedAt;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Attachment {
        private String url;
        private String name;
        private String type;
        private Long size;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReadInfo {
        private String userId;
        private LocalDateTime readAt;
    }
}
