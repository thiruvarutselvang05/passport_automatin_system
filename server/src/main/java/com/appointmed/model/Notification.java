package com.appointmed.model;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "notifications")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Notification {
    @Id private String id;
    private String userId;
    private String type;    // BOOKING | CANCELLATION | REMINDER | PAYMENT | SYSTEM | PROMO
    private String title;
    private String message;
    private boolean read;
    private String referenceId;
    @CreatedDate private LocalDateTime createdAt;
}
