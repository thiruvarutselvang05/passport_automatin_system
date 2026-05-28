package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "subscriptions")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Subscription {
    @Id private String id;
    private String userId;
    private String planId;   // BASIC | PRO | FAMILY
    private String status;   // ACTIVE | EXPIRED | CANCELLED
    private double price;
    private String currency;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private boolean autoRenew;
    private String stripeSubscriptionId;
    @CreatedDate private LocalDateTime createdAt;
}
