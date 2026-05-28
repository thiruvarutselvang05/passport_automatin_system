package com.appointmed.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

/**
 * POST /api/slots — Provider creates a time slot.
 * Mandatory API per specification.
 */
@Data
public class CreateSlotRequest {

    @NotNull(message = "Start time is required")
    private java.time.LocalDateTime startTime;

    @NotNull(message = "End time is required")
    private java.time.LocalDateTime endTime;

    @Min(value = 1, message = "Capacity must be at least 1")
    private int capacity = 1;

    @Min(value = 0, message = "Price cannot be negative")
    private double price;

    private int durationMinutes = 30;
    private boolean isRecurring = false;
    private String recurringRule;   // DAILY | WEEKLY | WEEKDAYS
    private String visibility = "PUBLIC";
}
