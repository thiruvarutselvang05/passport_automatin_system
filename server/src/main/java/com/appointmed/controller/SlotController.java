package com.appointmed.controller;

import com.appointmed.dto.request.CreateSlotRequest;
import com.appointmed.dto.response.SlotResponse;
import com.appointmed.model.Slot;
import com.appointmed.repository.SlotRepository;
import com.appointmed.service.SlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * SlotController — REST API for appointment slots.
 *
 * Mandatory APIs (per specification):
 *   GET    /slots                   — view available slots (public)
 *   GET    /slots/:id               — get a specific slot
 *   POST   /provider/slots          — provider creates a slot
 *   PUT    /provider/slots/:id      — provider updates a slot
 *   DELETE /provider/slots/:id      — provider deletes a slot
 *   GET    /provider/slots          — provider views own slots
 *   GET    /slots/provider/:id      — public: slots by provider
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SlotController {

    private final SlotService    slotService;
    private final SlotRepository slotRepo;

    // ══════════════════════════════════════════════════════
    //  PUBLIC — GET /api/slots
    //  View available appointment slots (no auth required)
    // ══════════════════════════════════════════════════════

    /**
     * GET /api/slots
     *
     * Query params (all optional):
     *   providerId     — filter by provider
     *   date           — filter by date (YYYY-MM-DD)
     *   specialization — filter by provider specialization
     *   minPrice       — minimum price filter
     *   maxPrice       — maximum price filter
     *
     * Returns: array of available SlotResponse objects
     */
    @GetMapping("/slots")
    public ResponseEntity<List<SlotResponse>> getAvailableSlots(
            @RequestParam(required = false) String providerId,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {

        List<SlotResponse> slots = slotService.getAvailableSlots(
                providerId, date, specialization, minPrice, maxPrice);
        return ResponseEntity.ok(slots);
    }

    /**
     * GET /api/slots/:id — get single slot details (public)
     */
    @GetMapping("/slots/{id}")
    public ResponseEntity<?> getSlotById(@PathVariable String id) {
        try {
            Slot slot = slotService.getById(id);
            return ResponseEntity.ok(slot);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * GET /slots/provider/:id — get slots for a specific provider
     */
    @GetMapping("/slots/provider/{providerId}")
    public ResponseEntity<?> getSlotsByProvider(@PathVariable String providerId) {
        List<SlotResponse> slots = slotService.getAvailableSlots(providerId, null, null, null, null);
        return ResponseEntity.ok(slots);
    }

    // ══════════════════════════════════════════════════════
    //  PROVIDER — manage own slots
    // ══════════════════════════════════════════════════════

    /**
     * GET /api/provider/slots — provider views their own slots
     * Requires: PROVIDER or ADMIN role
     */
    @GetMapping("/provider/slots")
    public ResponseEntity<List<Slot>> getMySlots(Authentication auth) {
        List<Slot> slots = slotService.getProviderSlots((String) auth.getPrincipal());
        return ResponseEntity.ok(slots);
    }

    /**
     * POST /api/provider/slots — provider creates a new time slot
     * Requires: PROVIDER or ADMIN role
     *
     * Request body:
     * {
     *   "startTime": "2026-04-01T09:00:00",
     *   "endTime":   "2026-04-01T09:30:00",
     *   "price":     500,
     *   "capacity":  1,
     *   "durationMinutes": 30
     * }
     */
    @PostMapping("/provider/slots")
    public ResponseEntity<?> createSlot(
            @Valid @RequestBody CreateSlotRequest req,
            Authentication auth) {
        try {
            Slot slot = slotService.createSlot((String) auth.getPrincipal(), req);
            return ResponseEntity.status(HttpStatus.CREATED).body(slot);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }



    /**
     * PUT /api/provider/slots/:id — provider updates a slot
     * Requires: PROVIDER or ADMIN role
     *
     * Request body (partial update supported):
     * {
     *   "price":      600,
     *   "capacity":   2,
     *   "status":     "BLOCKED",
     *   "visibility": "PRIVATE"
     * }
     */
    @PutMapping("/provider/slots/{id}")
    public ResponseEntity<?> updateSlot(
            @PathVariable String id,
            @RequestBody Map<String, Object> updates,
            Authentication auth) {
        try {
            Slot updated = slotService.updateSlot(id, (String) auth.getPrincipal(), updates);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * DELETE /api/provider/slots/:id — provider deletes a slot
     * Requires: PROVIDER or ADMIN role
     */
    @DeleteMapping("/provider/slots/{id}")
    public ResponseEntity<?> deleteSlot(
            @PathVariable String id,
            Authentication auth) {
        try {
            slotService.deleteSlot(id, (String) auth.getPrincipal());
            return ResponseEntity.ok(Map.of("message", "Slot deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ══════════════════════════════════════════════════════
    //  ADMIN — view all slots
    // ══════════════════════════════════════════════════════

    /**
     * GET /api/admin/slots — admin views all slots
     * Requires: ADMIN role
     */
    @GetMapping("/admin/slots")
    public ResponseEntity<?> adminGetAllSlots(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        var pageable = org.springframework.data.domain.PageRequest.of(page, size,
                org.springframework.data.domain.Sort.by(
                        org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(slotRepo.findAll(pageable));
    }

    /**
     * GET /api/admin/slots/stats — slot statistics for admin dashboard
     */
    @GetMapping("/admin/slots/stats")
    public ResponseEntity<?> slotStats() {
        List<Slot> all = slotRepo.findAll();
        long available = all.stream().filter(s -> "AVAILABLE".equals(s.getStatus())).count();
        long booked    = all.stream().filter(s -> "BOOKED".equals(s.getStatus())).count();
        long expired   = all.stream().filter(s -> "EXPIRED".equals(s.getStatus())).count();
        long blocked   = all.stream().filter(s -> "BLOCKED".equals(s.getStatus())).count();
        return ResponseEntity.ok(Map.of(
                "total", all.size(),
                "available", available,
                "booked", booked,
                "expired", expired,
                "blocked", blocked
        ));
    }
}
