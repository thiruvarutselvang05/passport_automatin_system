package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "coupons")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Coupon {
    @Id private String id;
    private String code;
    private String discountType;  // PERCENT | FLAT
    private double discountValue;
    private double minOrderAmount;
    private int    maxUses;
    private int    timesUsed;
    private boolean active;
    private String expiresAt;
    private String description;
    @CreatedDate private java.time.LocalDateTime createdAt;
}
