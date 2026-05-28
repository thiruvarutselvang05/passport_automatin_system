package com.appointmed.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * Unified appointment response DTO — returned for all appointment APIs.
 */
@Data
@Builder
public class AppointmentResponse {

    private String id;
    private String bookingReference;
    private String status;

    // Patient info
    private String userId;
    private String patientName;
    private String patientEmail;
    private String patientPhone;

    // Provider info
    private String providerId;
    private String providerName;
    private String providerSpecialization;

    // Slot info
    private String slotId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;

    // Financials
    private double price;
    private double taxAmount;
    private double discountAmount;
    private double totalAmount;
    private String paymentStatus;
    private String paymentMethod;

    // Extras
    private String notes;
    private String videoLink;
    private String qrCode;
    private boolean checkedIn;
    private boolean feedbackSubmitted;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Notification message (for booking confirmation)
    private String message;
}
