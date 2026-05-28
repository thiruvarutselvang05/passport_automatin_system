package com.appointmed.enums;

/**
 * AppointmentStatus — lifecycle states of an Appointment document.
 *
 *  PENDING    — booked but not yet confirmed
 *  CONFIRMED  — confirmed by provider / system
 *  COMPLETED  — appointment has taken place
 *  CANCELLED  — cancelled by user, provider, or admin
 *  RESCHEDULED — moved to a different slot (historical record)
 *  NO_SHOW    — patient did not attend
 */
public enum AppointmentStatus {
    PENDING,
    CONFIRMED,
    COMPLETED,
    CANCELLED,
    RESCHEDULED,
    NO_SHOW
}
