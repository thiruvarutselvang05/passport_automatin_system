package com.appointmed.model;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "chat_messages")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ChatMessage {
    @Id private String id;
    private String roomId;
    private String senderId;
    private String content;
    private String type;       // TEXT | VOICE | IMAGE
    private String audioUrl;
    private boolean read;
    private String readAt;
    private List<String> reactions;
    @CreatedDate private LocalDateTime createdAt;
}
