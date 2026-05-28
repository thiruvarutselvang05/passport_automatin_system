package com.appointmed.enums;

/**
 * SlotStatus — all possible states for an AppointmentSlot document.
 *
 *  AVAILABLE  — open for booking
 *  BOOKED     — reserved by a confirmed appointment
 *  BLOCKED    — provider has manually blocked the time
 *  CANCELLED  — provider cancelled/removed the slot
 *  EXPIRED    — past end-time, never booked
 */
public enum SlotStatus {
    AVAILABLE,
    BOOKED,
    BLOCKED,
    CANCELLED,
    EXPIRED
}
