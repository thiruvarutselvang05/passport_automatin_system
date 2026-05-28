package com.appointmed.model;

import com.appointmed.enums.SlotStatus;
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
 * AppointmentSlot — MongoDB document for a provider's bookable time window.
 *
 * Collection: appointment_slots
 *
 * Business rules enforced here:
 *  - providerId + slotDate + startTime must be unique per provider (overlap prevention at DB level)
 *  - isBooked is derived from status == BOOKED; kept as a convenience flag for simple queries
 */
@Document(collection = "appointment_slots")
@CompoundIndexes({
    @CompoundIndex(name = "provider_date_start",
                   def  = "{'providerId': 1, 'slotDate': 1, 'startTime': 1}",
                   unique = false)   // uniqueness enforced in service; index just speeds queries
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentSlot {

    @Id
    private String id;

    /** Links to Provider.id (the provider who owns this slot) */
    @Indexed
    private String providerId;

    /** Denormalized for fast display — kept in sync on provider profile save */
    private String providerName;

    /** e.g. "Cardiology", "General Medicine" */
    private String specialization;

    /** The calendar date of this slot (YYYY-MM-DD) */
    @Indexed
    private LocalDate slotDate;

    /** Wall-clock start time on slotDate */
    private LocalTime startTime;

    /** Wall-clock end time on slotDate */
    private LocalTime endTime;

    /** Combined datetime for range-based queries and overlap checks */
    private LocalDateTime startDateTime;
    private LocalDateTime endDateTime;

    /** Duration in minutes — computed from (endTime - startTime) */
    private int durationMinutes;

    /**
     * Current status of this slot.
     *  AVAILABLE  → can be booked
     *  BOOKED     → has an active appointment
     *  BLOCKED    → provider blocked it
     *  CANCELLED  → slot removed by provider
     *  EXPIRED    → past end time, never booked
     */
    @Indexed
    @Builder.Default
    private SlotStatus status = SlotStatus.AVAILABLE;

    /** Quick boolean mirror of (status == BOOKED) — for simple $eq queries */
    @Builder.Default
    private boolean isBooked = false;

    /** Consultation fee for this slot in INR */
    @Builder.Default
    private double price = 0.0;

    /** Max concurrent bookings (1 = exclusive slot) */
    @Builder.Default
    private int capacity = 1;

    /** How many of capacity are currently booked */
    @Builder.Default
    private int bookedCount = 0;

    /** Provider notes / instructions for this slot */
    private String notes;

    /** PUBLIC = visible to all patients; PRIVATE = invite-only */
    @Builder.Default
    private String visibility = "PUBLIC";

    /** Set to true if the slot is part of a recurring series */
    @Builder.Default
    private boolean isRecurring = false;

    /** e.g. "WEEKLY:MON,WED,FRI" */
    private String recurringRule;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
