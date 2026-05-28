package com.appointmed.service;

import com.appointmed.dto.request.CreateSlotRequest;
import com.appointmed.dto.response.SlotResponse;
import com.appointmed.model.Provider;
import com.appointmed.model.Slot;
import com.appointmed.model.User;
import com.appointmed.repository.ProviderRepository;
import com.appointmed.repository.SlotRepository;
import com.appointmed.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * SlotService — manages provider time slots.
 *
 * Mandatory APIs implemented:
 *   GET  /api/slots             — list available slots (with filters)
 *   POST /api/provider/slots    — provider creates a slot
 *   PUT  /api/provider/slots/:id — provider updates a slot
 *   DELETE /api/provider/slots/:id — provider deletes a slot
 *
 * MongoDB collections used: slots, providers
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SlotService {

    private final SlotRepository     slotRepo;
    private final ProviderRepository providerRepo;
    private final UserRepository     userRepo;

    // ─────────────────────────────────────────────────────
    //  GET /api/slots — list available slots (public)
    // ─────────────────────────────────────────────────────

    /**
     * Returns all available slots, optionally filtered by:
     *   - providerId
     *   - date (YYYY-MM-DD)
     *   - specialization
     *   - minPrice / maxPrice
     */
    public List<SlotResponse> getAvailableSlots(
            String providerId,
            String date,
            String specialization,
            Double minPrice,
            Double maxPrice) {

        List<Slot> slots = slotRepo.findAll().stream()
                .filter(s -> "AVAILABLE".equals(s.getStatus()))
                .filter(s -> s.getStartTime() != null && s.getStartTime().isAfter(LocalDateTime.now()))
                .filter(s -> "PUBLIC".equals(s.getVisibility()) || s.getVisibility() == null)  // PUBLIC or null (backwards compat)
                .filter(s -> providerId == null || providerId.isBlank() || providerId.equals(s.getProviderId()))
                .filter(s -> {
                    if (date == null || date.isBlank()) return true;
                    LocalDate d = LocalDate.parse(date);
                    return s.getStartTime().toLocalDate().equals(d);
                })
                .filter(s -> minPrice == null || s.getPrice() >= minPrice)
                .filter(s -> maxPrice == null || s.getPrice() <= maxPrice)
                .filter(s -> s.getBookedCount() < s.getCapacity())
                .sorted(Comparator.comparing(Slot::getStartTime))
                .collect(Collectors.toList());

        return slots.stream()
                .map(s -> enrichSlotResponse(s, specialization))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    /** Enrich a Slot with provider info; returns null if specialization filter doesn't match. */
    private SlotResponse enrichSlotResponse(Slot slot, String specialization) {
        Optional<Provider> providerOpt = providerRepo.findById(slot.getProviderId());
        if (providerOpt.isEmpty()) return null;

        Provider p = providerOpt.get();

        // Filter by specialization if provided
        if (specialization != null && !specialization.isBlank()) {
            if (p.getSpecialization() == null ||
                !p.getSpecialization().equalsIgnoreCase(specialization)) {
                return null;
            }
        }

        int available = slot.getCapacity() - slot.getBookedCount();

        return SlotResponse.builder()
                .id(slot.getId())
                .providerId(slot.getProviderId())
                .providerName(p.getFirstName() + " " + p.getLastName())
                .providerSpecialization(p.getSpecialization())
                .providerPhoto(p.getPhoto())
                .providerRating(p.getRating())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .durationMinutes(slot.getDurationMinutes() > 0 ? slot.getDurationMinutes() : slot.getSlotDuration())
                .price(slot.getPrice())
                .capacity(slot.getCapacity())
                .bookedCount(slot.getBookedCount())
                .availableCount(Math.max(0, available))
                .status(slot.getStatus())
                .visibility(slot.getVisibility())
                .isRecurring(slot.isRecurring())
                .createdAt(slot.getCreatedAt())
                .build();
    }

    // ─────────────────────────────────────────────────────
    //  GET /api/slots/:id — get a single slot
    // ─────────────────────────────────────────────────────

    public Slot getById(String id) {
        return slotRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found: " + id));
    }

    // ─────────────────────────────────────────────────────
    //  POST /api/provider/slots — provider creates a slot
    // ─────────────────────────────────────────────────────

    public Slot createSlot(String userId, CreateSlotRequest req) {
        Provider provider = providerRepo.findByUserId(userId)
                .orElseGet(() -> autoCreateProviderForUser(userId));

        if (req.getEndTime().isBefore(req.getStartTime()) ||
            req.getEndTime().isEqual(req.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time");
        }
        // Overlap check — only block if an AVAILABLE or BOOKED slot overlaps
        boolean overlap = slotRepo.findByProviderId(provider.getId()).stream()
                .filter(s -> "AVAILABLE".equals(s.getStatus()) || "BOOKED".equals(s.getStatus()))
                .anyMatch(s -> s.getStartTime() != null &&
                        s.getStartTime().isBefore(req.getEndTime()) &&
                        s.getEndTime().isAfter(req.getStartTime()));
        if (overlap) {
            throw new IllegalStateException("This time slot overlaps with an existing slot");
        }

        int duration = req.getDurationMinutes() > 0 ? req.getDurationMinutes()
                : (int) java.time.Duration.between(req.getStartTime(), req.getEndTime()).toMinutes();

        Slot slot = Slot.builder()
                .providerId(provider.getId())
                .startTime(req.getStartTime())
                .endTime(req.getEndTime())
                .durationMinutes(duration)
                .slotDuration(duration)
                .price(req.getPrice())
                .capacity(req.getCapacity() > 0 ? req.getCapacity() : 1)
                .bookedCount(0)
                .status("AVAILABLE")
                .visibility(req.getVisibility() != null ? req.getVisibility() : "PUBLIC")
                .isRecurring(req.isRecurring())
                .recurringRule(req.getRecurringRule())
                .isPublicSlot("PUBLIC".equals(req.getVisibility()))
                .build();

        Slot saved = slotRepo.save(slot);
        log.info("[SLOT] Created slotId={} providerId={} time={}", saved.getId(), provider.getId(), req.getStartTime());
        return saved;
    }

    // ─────────────────────────────────────────────────────
    //  PUT /api/provider/slots/:id — provider updates a slot
    // ─────────────────────────────────────────────────────

    public Slot updateSlot(String slotId, String userId, Map<String, Object> updates) {
        Provider provider = providerRepo.findByUserId(userId)
                .orElseGet(() -> autoCreateProviderForUser(userId));

        Slot slot = slotRepo.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found"));

        if (!slot.getProviderId().equals(provider.getId())) {
            throw new SecurityException("You do not own this slot");
        }
        if ("BOOKED".equals(slot.getStatus())) {
            throw new IllegalStateException("Cannot modify a fully booked slot");
        }

        if (updates.containsKey("price"))
            slot.setPrice(((Number) updates.get("price")).doubleValue());
        if (updates.containsKey("capacity"))
            slot.setCapacity(((Number) updates.get("capacity")).intValue());
        if (updates.containsKey("status"))
            slot.setStatus((String) updates.get("status"));
        if (updates.containsKey("visibility")) {
            slot.setVisibility((String) updates.get("visibility"));
            slot.setPublicSlot("PUBLIC".equals(updates.get("visibility")));
        }

        return slotRepo.save(slot);
    }

    // ─────────────────────────────────────────────────────
    //  DELETE /api/provider/slots/:id — provider deletes slot
    // ─────────────────────────────────────────────────────

    public void deleteSlot(String slotId, String userId) {
        Provider provider = providerRepo.findByUserId(userId)
                .orElseGet(() -> autoCreateProviderForUser(userId));

        Slot slot = slotRepo.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found"));

        if (!slot.getProviderId().equals(provider.getId())) {
            throw new SecurityException("You do not own this slot");
        }
        if ("BOOKED".equals(slot.getStatus()) && slot.getBookedCount() > 0) {
            throw new IllegalStateException("Cannot delete a slot with active bookings");
        }

        slotRepo.deleteById(slotId);
        log.info("[SLOT] Deleted slotId={} by userId={}", slotId, userId);
    }

    // ─────────────────────────────────────────────────────
    //  GET /api/provider/slots — provider's own slots
    // ─────────────────────────────────────────────────────

    public List<Slot> getProviderSlots(String userId) {
        Provider provider = providerRepo.findByUserId(userId)
                .orElseGet(() -> autoCreateProviderForUser(userId));
        return slotRepo.findByProviderId(provider.getId())
                .stream()
                .sorted(Comparator.comparing(
                        s -> s.getStartTime() != null ? s.getStartTime() : LocalDateTime.MIN))
                .collect(Collectors.toList());
    }

    // ─────────────────────────────────────────────────────
    //  Auto-expire past slots (called by scheduler)
    // ─────────────────────────────────────────────────────

    public int expirePastSlots() {
        List<Slot> expired = slotRepo.findAll().stream()
                .filter(s -> "AVAILABLE".equals(s.getStatus()))
                .filter(s -> s.getEndTime() != null && s.getEndTime().isBefore(LocalDateTime.now()))
                .collect(Collectors.toList());

        expired.forEach(s -> {
            s.setStatus("EXPIRED");
            slotRepo.save(s);
        });

        if (!expired.isEmpty())
            log.info("[SLOT] Auto-expired {} past slots", expired.size());

        return expired.size();
    }
    // ── Auto-create Provider profile from User data (safety net for existing accounts) ──
    private Provider autoCreateProviderForUser(String userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                    "User not found. Please log in again."));
        // Check one more time to avoid race conditions
        return providerRepo.findByUserId(userId).orElseGet(() -> {
            Provider p = Provider.builder()
                    .userId(userId)
                    .firstName(user.getFirstName())
                    .lastName(user.getLastName() != null ? user.getLastName() : "")
                    .email(user.getEmail())
                    .phone(user.getPhone())
                    .approved(false)
                    .status("PENDING")
                    .rating(0.0)
                    .totalRatings(0)
                    .totalAppointments(0)
                    .totalRevenue(0.0)
                    .walletBalance(0.0)
                    .subscriptionTier("BASIC")
                    .build();
            Provider saved = providerRepo.save(p);
            log.info("[SlotService] Auto-created Provider profile for userId={}", userId);
            return saved;
        });
    }

}
