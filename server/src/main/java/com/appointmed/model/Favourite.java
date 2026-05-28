package com.appointmed.model;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "favourites")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Favourite {
    @Id private String id;
    private String userId;
    private String providerId;
    @CreatedDate private LocalDateTime createdAt;
}
