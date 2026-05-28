package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "appointments")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Appointment {
    @Id private String id;
    private String bookingReference;
    private String userId;
    private String patientName;   // denormalized for quick display
    private String providerName;  // denormalized for quick display
    private String providerId;
    private String slotId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;           // PENDING | CONFIRMED | COMPLETED | CANCELLED | NO_SHOW
    private String notes;
    private double price;
    private double taxAmount;
    private double discountAmount;
    private double totalAmount;
    private String paymentStatus;    // UNPAID | PAID | REFUNDED | PARTIAL_REFUND
    private String paymentMethod;
    private String couponCode;
    private boolean usedLoyaltyPoints;
    private int loyaltyPointsUsed;
    private String cancelReason;
    private String cancelledBy;
    private boolean isGroup;
    private List<String> groupMemberIds;
    private boolean isRecurring;
    private String recurringGroupId;
    private String prescriptionUrl;
    private String videoLink;
    private String qrCode;
    private boolean feedbackSubmitted;
    private boolean checkedIn;           // #105 QR check-in
    private LocalDateTime checkInTime;
    private double lateCancelFee;        // #140
    private boolean followUpSuggested;
    private double noShowPenalty;
    @CreatedDate private LocalDateTime createdAt;
    @LastModifiedDate private LocalDateTime updatedAt;
}
