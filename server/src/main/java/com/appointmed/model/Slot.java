package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "slots")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Slot {
    @Id private String id;
    private String providerId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private int durationMinutes;
    private int slotDuration;       // Feature #46 — slot duration alias
    private double price;
    private int capacity;
    private int bookedCount;
    private String status;       // AVAILABLE | BOOKED | EXPIRED | BLOCKED
    private String visibility;   // PUBLIC | PRIVATE
    private boolean isPublicSlot; // Feature #49 — convenience alias
    private boolean isRecurring;
    private String recurringRule;
    @CreatedDate private LocalDateTime createdAt;
}
