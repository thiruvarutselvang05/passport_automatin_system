package com.appointmed.model;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "audit_logs")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuditLog {
    @Id private String id;
    private String actorId;
    private String actorRole;
    private String action;
    private String targetId;
    private String targetType;
    private String details;
    private String ipAddress;
    private String userAgent;
    @CreatedDate private LocalDateTime createdAt;
}
