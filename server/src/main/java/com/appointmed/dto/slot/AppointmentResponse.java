package com.appointmed.dto.slot;

import com.appointmed.enums.AppointmentStatus;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Data
public class AppointmentResponse {
    private String id;
    private String bookingReference;
    private String userId;
    private String patientName;
    private String providerId;
    private String providerName;
    private String specialization;
    private String slotId;
    private LocalDate appointmentDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private AppointmentStatus status;
    private String reason;
    private String cancelReason;
    private String cancelledBy;
    private int rescheduleCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
