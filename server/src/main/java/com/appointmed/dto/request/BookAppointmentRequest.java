package com.appointmed.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * POST /api/appointments — Book an appointment.
 * Mandatory API per specification.
 */
@Data
public class BookAppointmentRequest {

    @NotBlank(message = "Slot ID is required")
    private String slotId;

    @NotBlank(message = "Provider ID is required")
    private String providerId;

    private String notes;
    private String couponCode;
    private String paymentMethod;   // card | wallet | cash
    private boolean useLoyaltyPoints;
    private boolean isGroup;
    private java.util.List<String> groupMemberIds;
}
