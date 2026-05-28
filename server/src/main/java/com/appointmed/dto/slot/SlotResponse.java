package com.appointmed.dto.slot;

import com.appointmed.enums.SlotStatus;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Data
public class SlotResponse {
    private String id;
    private String providerId;
    private String providerName;
    private String specialization;
    private LocalDate slotDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private int durationMinutes;
    private SlotStatus status;
    private boolean isBooked;
    private double price;
    private int capacity;
    private int bookedCount;
    private int availableCount;
    private String notes;
    private String visibility;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
