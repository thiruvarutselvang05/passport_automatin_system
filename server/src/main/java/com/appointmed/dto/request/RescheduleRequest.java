package com.appointmed.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * PUT /api/appointments/:id — Reschedule appointment.
 * Mandatory API per specification.
 */
@Data
public class RescheduleRequest {

    @NotBlank(message = "New slot ID is required")
    private String newSlotId;

    private String reason;
}
