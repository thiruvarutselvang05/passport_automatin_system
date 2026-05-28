package com.appointmed.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * GET /api/slots — Response DTO for available appointment slots.
 */
@Data
@Builder
public class SlotResponse {

    private String id;
    private String providerId;
    private String providerName;
    private String providerSpecialization;
    private String providerPhoto;
    private double providerRating;

    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private int durationMinutes;

    private double price;
    private int capacity;
    private int bookedCount;
    private int availableCount;
    private String status;       // AVAILABLE | BOOKED | EXPIRED
    private String visibility;   // PUBLIC | PRIVATE

    private boolean isRecurring;
    private LocalDateTime createdAt;
}
