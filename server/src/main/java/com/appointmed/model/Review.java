package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "reviews")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Review {
    @Id private String id;
    private String userId;
    private String providerId;
    private String appointmentId;
    private int    rating;        // 1-5
    private String comment;
    private String sentiment;     // POSITIVE | NEUTRAL | NEGATIVE (#96)
    private double sentimentScore;
    private String providerResponse; // #110 provider response
    private java.util.List<String> tags;
    @CreatedDate private java.time.LocalDateTime createdAt;
}
