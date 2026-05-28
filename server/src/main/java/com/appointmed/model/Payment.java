package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "payments")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Payment {
    @Id private String id;
    private String appointmentId;
    private String userId;
    private String providerId;
    private double amount;
    private double taxAmount;
    private double discountAmount;
    private String currency;
    private String method;         // card | upi | wallet | netbanking | loyalty
    private String status;         // SUCCESS | FAILED | PENDING | REFUNDED | PARTIAL_REFUND
    private String invoiceNumber;
    private String razorpayOrderId;    // Razorpay order ID (order_XXXX)
    private String razorpayPaymentId;  // Razorpay payment ID after capture (pay_XXXX)
    private String razorpaySignature;  // HMAC-SHA256 signature for verification
    private String stripePaymentId;    // kept for backward compatibility
    private boolean refunded;
    private double refundAmount;
    private String refundReason;
    private String specialization; // for spend analytics
    @CreatedDate private LocalDateTime createdAt;
}
