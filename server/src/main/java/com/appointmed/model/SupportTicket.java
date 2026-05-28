package com.appointmed.model;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "support_tickets")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SupportTicket {
    @Id private String id;
    private String userId;
    private String category;  // GENERAL | BOOKING | PAYMENT | ACCOUNT | TECHNICAL
    private String subject;
    private String message;
    private String status;    // OPEN | IN_PROGRESS | RESOLVED | CLOSED
    private String adminReply;
    @CreatedDate private LocalDateTime createdAt;
}
