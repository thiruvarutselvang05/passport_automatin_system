package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "penalties")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Penalty {
    @Id private String id;
    private String userId;
    private String appointmentId;
    private String type;          // NO_SHOW | LATE_CANCEL
    private double amount;
    private String status;        // PENDING | PAID | WAIVED | WAIVER_PENDING
    private String waiverReason;
    private String paidAt;
    @CreatedDate private java.time.LocalDateTime createdAt;
}
