package com.appointmed.model;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "login_history")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LoginHistory {
    @Id private String id;
    private String userId;
    private String ipAddress;
    private String device;
    private String browser;
    private String location;
    private boolean suspicious;
    private boolean success;
    @CreatedDate private LocalDateTime createdAt;
}
