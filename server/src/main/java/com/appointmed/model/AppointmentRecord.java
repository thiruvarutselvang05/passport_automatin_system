package com.appointmed.model;

import com.appointmed.enums.AppointmentStatus;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

/**
 * AppointmentRecord — MongoDB document representing a booking.
 *
 * Collection: appointments_v2
 *
 * Kept separate from the existing Appointment collection so the spec
 * module is fully self-contained and does not break existing functionality.
 * All spec APIs (POST /api/appointments, etc.) use this collection.
 */
@Document(collection = "appointments_v2")
@CompoundIndexes({
    @CompoundIndex(name = "user_status",     def = "{'userId':1,'status':1}"),
    @CompoundIndex(name = "provider_status", def = "{'providerId':1,'status':1}")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentRecord {

    @Id
    private String id;

    /** Unique human-readable reference e.g. APT-A3B7C9 */
    @Indexed(unique = true)
    private String bookingReference;

    /** ID of the patient (User) who made the booking */
    @Indexed
    private String userId;

    /** Denormalized patient name */
    private String patientName;

    /** ID of the Provider */
    @Indexed
    private String providerId;

    /** Denormalized provider name */
    private String providerName;

    /** Denormalized specialization */
    private String specialization;

    /** The AppointmentSlot.id this booking is for */
    @Indexed
    private String slotId;

    /** Calendar date of the appointment */
    private LocalDate appointmentDate;

    /** Start/end times (copied from slot at booking time) */
    private LocalTime startTime;
    private LocalTime endTime;

    /** Combined datetimes for range filtering */
    private LocalDateTime startDateTime;
    private LocalDateTime endDateTime;

    /**
     * Lifecycle status.
     * Default: CONFIRMED (system auto-confirms on booking).
     */
    @Builder.Default
    private AppointmentStatus status = AppointmentStatus.CONFIRMED;

    /** Patient's reason/notes for the appointment */
    private String reason;

    /** Reason provided when status → CANCELLED */
    private String cancelReason;

    /** Who cancelled: "USER" | "PROVIDER" | "ADMIN" */
    private String cancelledBy;

    /**
     * Rescheduling history.
     * When a reschedule happens the OLD slotId is stored here for audit.
     */
    private String previousSlotId;
    private LocalDate previousAppointmentDate;

    /** Number of times this appointment has been rescheduled */
    @Builder.Default
    private int rescheduleCount = 0;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
