package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "waitlists")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Waitlist {
    @Id private String id;
    private String userId;
    private String providerId;
    private String specialization;
    private String preferredDate;
    private String preferredTime;
    private String notes;
    private String status;     // QUEUED | NOTIFIED | BOOKED | EXPIRED
    private int    position;
    @CreatedDate private java.time.LocalDateTime createdAt;
}
