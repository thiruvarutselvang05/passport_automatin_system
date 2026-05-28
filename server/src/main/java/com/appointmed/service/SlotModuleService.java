package com.appointmed.service;

import com.appointmed.dto.slot.*;
import com.appointmed.enums.AppointmentStatus;
import com.appointmed.enums.SlotStatus;
import com.appointmed.model.*;
import com.appointmed.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * SlotModuleService — all business logic for the Appointment Slot module.
 *
 * Business rules enforced:
 *  1. Only AVAILABLE slots can be booked
 *  2. No double-booking (one active appointment per slot unless capacity > 1)
 *  3. No overlapping slots for the same provider
 *  4. Providers can only manage their own slots
 *  5. On reschedule: release old slot, lock new slot, update appointment
 *  6. On cancellation: release the slot back to AVAILABLE
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SlotModuleService {

    private final AppointmentSlotRepository  slotRepo;
    private final AppointmentRecordRepository apptRepo;
    private final ProviderRepository          providerRepo;
    private final UserRepository              userRepo;

    // ═══════════════════════════════════════════════════════════════════
    //  SLOT — USER: Browse available slots
    // ═══════════════════════════════════════════════════════════════════

    /**
     * Returns AVAILABLE slots with optional filters.
     * Used by GET /api/slots
     */
    public List<SlotResponse> getAvailableSlots(String providerId, String dateStr,
                                                 String specialization, Double minPrice,
                                                 Double maxPrice) {
        List<AppointmentSlot> slots;

        if (providerId != null && !providerId.isBlank() && dateStr != null && !dateStr.isBlank()) {
            slots = slotRepo.findAvailableByDateAndProvider(LocalDate.parse(dateStr), providerId);
        } else if (providerId != null && !providerId.isBlank()) {
            slots = slotRepo.findAvailableByProvider(providerId);
        } else if (dateStr != null && !dateStr.isBlank()) {
            slots = slotRepo.findAvailableByDate(LocalDate.parse(dateStr));
        } else if (specialization != null && !specialization.isBlank()) {
            slots = slotRepo.findAvailableBySpecialization(specialization);
        } else {
            slots = slotRepo.findAvailableAfter(LocalDateTime.now());
        }

        return slots.stream()
                .filter(s -> s.getStartDateTime() != null &&
                             s.getStartDateTime().isAfter(LocalDateTime.now()))
                .filter(s -> minPrice == null || s.getPrice() >= minPrice)
                .filter(s -> maxPrice == null || s.getPrice() <= maxPrice)
                .filter(s -> specialization == null || specialization.isBlank() ||
                             (s.getSpecialization() != null &&
                              s.getSpecialization().equalsIgnoreCase(specialization)))
                .filter(s -> "PUBLIC".equalsIgnoreCase(s.getVisibility()))
                .sorted(Comparator.comparing(AppointmentSlot::getStartDateTime))
                .map(this::toSlotResponse)
                .collect(Collectors.toList());
    }

    // ═══════════════════════════════════════════════════════════════════
    //  SLOT — PROVIDER: CRUD
    // ═══════════════════════════════════════════════════════════════════

    /**
     * Returns all slots belonging to the logged-in provider.
     * Used by GET /api/providers/slots
     */
    public List<SlotResponse> getProviderSlots(String userId) {
        Provider provider = requireProviderByUserId(userId);
        return slotRepo.findByProviderIdOrderBySlotDateAscStartTimeAsc(provider.getId())
                .stream()
                .map(this::toSlotResponse)
                .collect(Collectors.toList());
    }

    /**
     * Provider creates a new slot.
     * Validates: no overlap with existing slots for this provider.
     * Used by POST /api/providers/slots
     */
    public SlotResponse createSlot(String userId, CreateSlotRequest req) {
        Provider provider = requireProviderByUserId(userId);
        validateSlotTimes(req.getSlotDate(), req.getStartTime(), req.getEndTime());

        LocalDateTime startDt = LocalDateTime.of(req.getSlotDate(), req.getStartTime());
        LocalDateTime endDt   = LocalDateTime.of(req.getSlotDate(), req.getEndTime());

        // Overlap check
        List<AppointmentSlot> overlaps = slotRepo.findOverlapping(
                provider.getId(), startDt, endDt);
        if (!overlaps.isEmpty()) {
            throw new IllegalStateException(
                "This time slot overlaps with your existing slot: " +
                overlaps.get(0).getStartTime() + " – " + overlaps.get(0).getEndTime() +
                " on " + overlaps.get(0).getSlotDate());
        }

        int duration = (int) ChronoUnit.MINUTES.between(req.getStartTime(), req.getEndTime());

        AppointmentSlot slot = AppointmentSlot.builder()
                .providerId(provider.getId())
                .providerName(provider.getFirstName() + " " + provider.getLastName())
                .specialization(provider.getSpecialization())
                .slotDate(req.getSlotDate())
                .startTime(req.getStartTime())
                .endTime(req.getEndTime())
                .startDateTime(startDt)
                .endDateTime(endDt)
                .durationMinutes(duration)
                .price(req.getPrice())
                .capacity(req.getCapacity())
                .bookedCount(0)
                .status(SlotStatus.AVAILABLE)
                .isBooked(false)
                .notes(req.getNotes())
                .visibility(req.getVisibility() != null ? req.getVisibility() : "PUBLIC")
                .build();

        AppointmentSlot saved = slotRepo.save(slot);
        log.info("[Slot] Created slotId={} providerId={} date={} {}–{}",
                saved.getId(), provider.getId(), req.getSlotDate(),
                req.getStartTime(), req.getEndTime());
        return toSlotResponse(saved);
    }

    /**
     * Provider updates their own slot.
     * Cannot modify a BOOKED slot's time.
     * Used by PUT /api/providers/slots/{id}
     */
    public SlotResponse updateSlot(String slotId, String userId, UpdateSlotRequest req) {
        Provider provider = requireProviderByUserId(userId);
        AppointmentSlot slot = requireSlotOwnedBy(slotId, provider.getId());

        boolean timeChanging = req.getSlotDate() != null || req.getStartTime() != null
                                || req.getEndTime() != null;

        if (timeChanging && slot.getStatus() == SlotStatus.BOOKED) {
            throw new IllegalStateException(
                "Cannot change the time of a booked slot. Cancel the appointment first.");
        }

        // Compute new time values
        LocalDate  newDate  = req.getSlotDate()  != null ? req.getSlotDate()  : slot.getSlotDate();
        LocalTime  newStart = req.getStartTime() != null ? req.getStartTime() : slot.getStartTime();
        LocalTime  newEnd   = req.getEndTime()   != null ? req.getEndTime()   : slot.getEndTime();

        if (timeChanging) {
            validateSlotTimes(newDate, newStart, newEnd);
            LocalDateTime newStartDt = LocalDateTime.of(newDate, newStart);
            LocalDateTime newEndDt   = LocalDateTime.of(newDate, newEnd);

            List<AppointmentSlot> overlaps = slotRepo.findOverlappingExcluding(
                    provider.getId(), slotId, newStartDt, newEndDt);
            if (!overlaps.isEmpty()) {
                throw new IllegalStateException(
                    "Updated time overlaps with another slot: " +
                    overlaps.get(0).getStartTime() + " on " + overlaps.get(0).getSlotDate());
            }

            slot.setSlotDate(newDate);
            slot.setStartTime(newStart);
            slot.setEndTime(newEnd);
            slot.setStartDateTime(newStartDt);
            slot.setEndDateTime(newEndDt);
            slot.setDurationMinutes((int) ChronoUnit.MINUTES.between(newStart, newEnd));
        }

        if (req.getPrice()      != null) slot.setPrice(req.getPrice());
        if (req.getCapacity()   != null) slot.setCapacity(req.getCapacity());
        if (req.getNotes()      != null) slot.setNotes(req.getNotes());
        if (req.getVisibility() != null) slot.setVisibility(req.getVisibility());

        if (req.getStatus() != null) {
            SlotStatus newStatus = SlotStatus.valueOf(req.getStatus());
            if (newStatus == SlotStatus.BOOKED) {
                throw new IllegalArgumentException("Cannot manually set status to BOOKED");
            }
            slot.setStatus(newStatus);
            slot.setBooked(newStatus == SlotStatus.BOOKED);
        }

        AppointmentSlot updated = slotRepo.save(slot);
        log.info("[Slot] Updated slotId={} by provider={}", slotId, provider.getId());
        return toSlotResponse(updated);
    }

    /**
     * Provider deletes their own slot (soft: marks CANCELLED; hard: if never booked).
     * Used by DELETE /api/providers/slots/{id}
     */
    public void deleteSlot(String slotId, String userId) {
        Provider provider = requireProviderByUserId(userId);
        AppointmentSlot slot = requireSlotOwnedBy(slotId, provider.getId());

        if (slot.getStatus() == SlotStatus.BOOKED) {
            throw new IllegalStateException(
                "Cannot delete a booked slot. Cancel the appointment first.");
        }

        // If it was never booked, physically delete it; otherwise soft-cancel for audit
        if (slot.getBookedCount() == 0) {
            slotRepo.deleteById(slotId);
        } else {
            slot.setStatus(SlotStatus.CANCELLED);
            slotRepo.save(slot);
        }
        log.info("[Slot] Deleted/cancelled slotId={} by provider={}", slotId, provider.getId());
    }

    // ═══════════════════════════════════════════════════════════════════
    //  APPOINTMENT — USER: Book / Reschedule / Cancel / View
    // ═══════════════════════════════════════════════════════════════════

    /**
     * User books an available slot.
     * Used by POST /api/appointments
     */
    public AppointmentResponse bookAppointment(String userId, BookAppointmentRequest req) {
        User user = requireUser(userId);
        AppointmentSlot slot = slotRepo.findById(req.getSlotId())
                .orElseThrow(() -> new IllegalArgumentException(
                    "Slot not found: " + req.getSlotId()));

        // Business rule: only AVAILABLE slots can be booked
        if (slot.getStatus() != SlotStatus.AVAILABLE) {
            throw new IllegalStateException(
                "Slot is not available for booking. Current status: " + slot.getStatus());
        }

        // Business rule: prevent double booking (same user + same slot)
        boolean alreadyBooked = apptRepo.existsByUserIdAndSlotIdAndStatusNot(
                userId, req.getSlotId(), AppointmentStatus.CANCELLED);
        if (alreadyBooked) {
            throw new IllegalStateException("You already have an appointment for this slot.");
        }

        // Capacity check
        if (slot.getBookedCount() >= slot.getCapacity()) {
            throw new IllegalStateException("This slot is fully booked.");
        }

        providerRepo.findById(slot.getProviderId())
                .orElseThrow(() -> new IllegalArgumentException("Provider not found"));

        String ref = "APT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        AppointmentRecord apt = AppointmentRecord.builder()
                .bookingReference(ref)
                .userId(userId)
                .patientName(user.getFirstName() + " " + user.getLastName())
                .providerId(slot.getProviderId())
                .providerName(slot.getProviderName())
                .specialization(slot.getSpecialization())
                .slotId(slot.getId())
                .appointmentDate(slot.getSlotDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .startDateTime(slot.getStartDateTime())
                .endDateTime(slot.getEndDateTime())
                .status(AppointmentStatus.CONFIRMED)
                .reason(req.getReason())
                .rescheduleCount(0)
                .build();

        AppointmentRecord saved = apptRepo.save(apt);

        // Update slot
        slot.setBookedCount(slot.getBookedCount() + 1);
        if (slot.getBookedCount() >= slot.getCapacity()) {
            slot.setStatus(SlotStatus.BOOKED);
            slot.setBooked(true);
        }
        slotRepo.save(slot);

        log.info("[Booking] userId={} booked slotId={} ref={}", userId, slot.getId(), ref);
        return toAppointmentResponse(saved);
    }

    /**
     * User reschedules their appointment to a different slot.
     * Used by PUT /api/appointments/{id}
     *
     * Steps:
     *  1. Validate appointment belongs to user
     *  2. Validate new slot is AVAILABLE
     *  3. Release old slot
     *  4. Lock new slot
     *  5. Update appointment record
     */
    public AppointmentResponse rescheduleAppointment(String appointmentId, String userId,
                                                      RescheduleRequest req) {
        AppointmentRecord apt = requireAppointmentOwnedBy(appointmentId, userId);

        if (apt.getStatus() == AppointmentStatus.CANCELLED ||
            apt.getStatus() == AppointmentStatus.COMPLETED) {
            throw new IllegalStateException(
                "Cannot reschedule a " + apt.getStatus().name().toLowerCase() + " appointment.");
        }

        String oldSlotId = apt.getSlotId();
        if (oldSlotId.equals(req.getNewSlotId())) {
            throw new IllegalArgumentException("New slot is the same as the current slot.");
        }

        AppointmentSlot newSlot = slotRepo.findById(req.getNewSlotId())
                .orElseThrow(() -> new IllegalArgumentException(
                    "New slot not found: " + req.getNewSlotId()));

        if (newSlot.getStatus() != SlotStatus.AVAILABLE) {
            throw new IllegalStateException(
                "New slot is not available. Status: " + newSlot.getStatus());
        }
        if (newSlot.getBookedCount() >= newSlot.getCapacity()) {
            throw new IllegalStateException("New slot is fully booked.");
        }

        // Release old slot
        slotRepo.findById(oldSlotId).ifPresent(old -> {
            old.setBookedCount(Math.max(0, old.getBookedCount() - 1));
            if (old.getBookedCount() < old.getCapacity()) {
                old.setStatus(SlotStatus.AVAILABLE);
                old.setBooked(false);
            }
            slotRepo.save(old);
        });

        // Update appointment record
        apt.setPreviousSlotId(oldSlotId);
        apt.setPreviousAppointmentDate(apt.getAppointmentDate());
        apt.setSlotId(newSlot.getId());
        apt.setAppointmentDate(newSlot.getSlotDate());
        apt.setStartTime(newSlot.getStartTime());
        apt.setEndTime(newSlot.getEndTime());
        apt.setStartDateTime(newSlot.getStartDateTime());
        apt.setEndDateTime(newSlot.getEndDateTime());
        apt.setProviderName(newSlot.getProviderName());
        apt.setSpecialization(newSlot.getSpecialization());
        apt.setStatus(AppointmentStatus.CONFIRMED);
        apt.setRescheduleCount(apt.getRescheduleCount() + 1);
        if (req.getReason() != null) apt.setReason(req.getReason());

        AppointmentRecord updated = apptRepo.save(apt);

        // Lock new slot
        newSlot.setBookedCount(newSlot.getBookedCount() + 1);
        if (newSlot.getBookedCount() >= newSlot.getCapacity()) {
            newSlot.setStatus(SlotStatus.BOOKED);
            newSlot.setBooked(true);
        }
        slotRepo.save(newSlot);

        log.info("[Reschedule] appointmentId={} userId={} oldSlot={} newSlot={}",
                appointmentId, userId, oldSlotId, newSlot.getId());
        return toAppointmentResponse(updated);
    }

    /**
     * User cancels their appointment.
     * Used by DELETE /api/appointments/{id}
     */
    public AppointmentResponse cancelAppointment(String appointmentId, String userId,
                                                  String reason) {
        AppointmentRecord apt = requireAppointmentOwnedBy(appointmentId, userId);

        if (apt.getStatus() == AppointmentStatus.CANCELLED) {
            throw new IllegalStateException("Appointment is already cancelled.");
        }
        if (apt.getStatus() == AppointmentStatus.COMPLETED) {
            throw new IllegalStateException("Cannot cancel a completed appointment.");
        }

        apt.setStatus(AppointmentStatus.CANCELLED);
        apt.setCancelReason(reason != null ? reason : "Cancelled by user");
        apt.setCancelledBy("USER");
        AppointmentRecord saved = apptRepo.save(apt);

        // Release slot
        releaseSlot(apt.getSlotId());

        log.info("[Cancel] appointmentId={} userId={} reason={}", appointmentId, userId, reason);
        return toAppointmentResponse(saved);
    }

    /**
     * Returns the current user's appointment history (newest first).
     * Used by GET /api/appointments/my
     */
    public List<AppointmentResponse> getMyAppointments(String userId) {
        return apptRepo.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toAppointmentResponse)
                .collect(Collectors.toList());
    }

    // ═══════════════════════════════════════════════════════════════════
    //  APPOINTMENT — PROVIDER
    // ═══════════════════════════════════════════════════════════════════

    /**
     * Returns all appointments for the logged-in provider.
     * Used by GET /api/providers/appointments
     */
    public List<AppointmentResponse> getProviderAppointments(String userId,
                                                              AppointmentStatus statusFilter) {
        Provider provider = requireProviderByUserId(userId);
        List<AppointmentRecord> apts = statusFilter != null
                ? apptRepo.findByProviderIdAndStatus(provider.getId(), statusFilter)
                : apptRepo.findByProviderIdOrderByAppointmentDateAscStartTimeAsc(provider.getId());

        return apts.stream()
                .map(this::toAppointmentResponse)
                .collect(Collectors.toList());
    }

    // ═══════════════════════════════════════════════════════════════════
    //  ADMIN: Paginated queries with multi-field filtering
    // ═══════════════════════════════════════════════════════════════════

    public Page<SlotResponse> adminGetSlots(String providerId, LocalDate date,
                                             SlotStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.ASC, "slotDate", "startTime"));

        Page<AppointmentSlot> raw;
        if (providerId != null && !providerId.isBlank()) {
            raw = slotRepo.findByProviderId(providerId, pageable);
        } else if (status != null) {
            raw = slotRepo.findByStatus(status, pageable);
        } else if (date != null) {
            raw = slotRepo.findBySlotDate(date, pageable);
        } else {
            raw = slotRepo.findAll(pageable);
        }

        return raw.map(this::toSlotResponse);
    }

    public SlotResponse adminGetSlotById(String slotId) {
        AppointmentSlot slot = slotRepo.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found: " + slotId));
        return toSlotResponse(slot);
    }

    public Page<AppointmentResponse> adminGetAppointments(String userId, String providerId,
                                                          LocalDate date, AppointmentStatus status,
                                                          int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<AppointmentRecord> raw;
        if (userId != null && !userId.isBlank()) {
            raw = apptRepo.findByUserId(userId, pageable);
        } else if (providerId != null && !providerId.isBlank() && date != null) {
            raw = apptRepo.findByProviderIdAndDate(providerId, date, pageable);
        } else if (providerId != null && !providerId.isBlank()) {
            raw = apptRepo.findByProviderId(providerId, pageable);
        } else if (status != null) {
            raw = apptRepo.findByStatus(status, pageable);
        } else if (date != null) {
            raw = apptRepo.findByAppointmentDate(date, pageable);
        } else {
            raw = apptRepo.findAll(pageable);
        }

        return raw.map(this::toAppointmentResponse);
    }

    public AppointmentResponse adminGetAppointmentById(String id) {
        AppointmentRecord apt = apptRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found: " + id));
        return toAppointmentResponse(apt);
    }

    // ═══════════════════════════════════════════════════════════════════
    //  Private helpers
    // ═══════════════════════════════════════════════════════════════════

    private void validateSlotTimes(LocalDate date, LocalTime start, LocalTime end) {
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("End time must be after start time.");
        }
        if (date != null && date.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Cannot create slots in the past.");
        }
    }

    private Provider requireProviderByUserId(String userId) {
        return providerRepo.findByUserId(userId)
                .orElseGet(() -> {
                    // Auto-create provider profile (safety net for existing accounts)
                    User user = userRepo.findById(userId)
                            .orElseThrow(() -> new IllegalArgumentException("User not found"));
                    Provider p = Provider.builder()
                            .userId(userId)
                            .firstName(user.getFirstName())
                            .lastName(user.getLastName() != null ? user.getLastName() : "")
                            .email(user.getEmail())
                            .approved(false).status("PENDING")
                            .rating(0.0).totalRevenue(0.0).walletBalance(0.0)
                            .subscriptionTier("BASIC")
                            .build();
                    return providerRepo.save(p);
                });
    }

    private User requireUser(String userId) {
        return userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private AppointmentSlot requireSlotOwnedBy(String slotId, String providerId) {
        AppointmentSlot slot = slotRepo.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found: " + slotId));
        if (!providerId.equals(slot.getProviderId())) {
            throw new SecurityException("You do not own this slot.");
        }
        return slot;
    }

    private AppointmentRecord requireAppointmentOwnedBy(String apptId, String userId) {
        AppointmentRecord apt = apptRepo.findById(apptId)
                .orElseThrow(() -> new IllegalArgumentException(
                    "Appointment not found: " + apptId));
        if (!userId.equals(apt.getUserId())) {
            throw new SecurityException("You do not own this appointment.");
        }
        return apt;
    }

    private void releaseSlot(String slotId) {
        slotRepo.findById(slotId).ifPresent(slot -> {
            slot.setBookedCount(Math.max(0, slot.getBookedCount() - 1));
            if (slot.getBookedCount() < slot.getCapacity() &&
                slot.getStatus() == SlotStatus.BOOKED) {
                slot.setStatus(SlotStatus.AVAILABLE);
                slot.setBooked(false);
            }
            slotRepo.save(slot);
        });
    }

    // ── Mappers ──────────────────────────────────────────────────────────

    public SlotResponse toSlotResponse(AppointmentSlot s) {
        SlotResponse r = new SlotResponse();
        r.setId(s.getId());
        r.setProviderId(s.getProviderId());
        r.setProviderName(s.getProviderName());
        r.setSpecialization(s.getSpecialization());
        r.setSlotDate(s.getSlotDate());
        r.setStartTime(s.getStartTime());
        r.setEndTime(s.getEndTime());
        r.setDurationMinutes(s.getDurationMinutes());
        r.setStatus(s.getStatus());
        r.setBooked(s.isBooked());
        r.setPrice(s.getPrice());
        r.setCapacity(s.getCapacity());
        r.setBookedCount(s.getBookedCount());
        r.setAvailableCount(Math.max(0, s.getCapacity() - s.getBookedCount()));
        r.setNotes(s.getNotes());
        r.setVisibility(s.getVisibility());
        r.setCreatedAt(s.getCreatedAt());
        r.setUpdatedAt(s.getUpdatedAt());
        return r;
    }

    public AppointmentResponse toAppointmentResponse(AppointmentRecord a) {
        AppointmentResponse r = new AppointmentResponse();
        r.setId(a.getId());
        r.setBookingReference(a.getBookingReference());
        r.setUserId(a.getUserId());
        r.setPatientName(a.getPatientName());
        r.setProviderId(a.getProviderId());
        r.setProviderName(a.getProviderName());
        r.setSpecialization(a.getSpecialization());
        r.setSlotId(a.getSlotId());
        r.setAppointmentDate(a.getAppointmentDate());
        r.setStartTime(a.getStartTime());
        r.setEndTime(a.getEndTime());
        r.setStatus(a.getStatus());
        r.setReason(a.getReason());
        r.setCancelReason(a.getCancelReason());
        r.setCancelledBy(a.getCancelledBy());
        r.setRescheduleCount(a.getRescheduleCount());
        r.setCreatedAt(a.getCreatedAt());
        r.setUpdatedAt(a.getUpdatedAt());
        return r;
    }
}
