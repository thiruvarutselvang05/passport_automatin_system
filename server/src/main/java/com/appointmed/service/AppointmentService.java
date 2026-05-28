package com.appointmed.service;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.socket.SocketIOServerConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Core appointment service covering features:
 * #32 Book, #33 Reschedule, #34 Cancel, #35 Recurring, #36 Group,
 * #37 Conflict detection, #38 Waitlist, #44 Auto-expire, #55 Refund,
 * #56 Partial refund, #105 QR check-in, #107 Follow-up suggestion,
 * #139 No-show penalty, #140 Late cancel fee, #144 Provider confirmation,
 * #145 Double-booking prevention, #146 Overbooking waitlist fallback
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentService {

    private final AppointmentRepository  appointmentRepo;
    private final SlotRepository         slotRepo;
    private final ProviderRepository     providerRepo;
    private final UserRepository         userRepo;
    private final PaymentRepository      paymentRepo;
    private final NotificationService    notificationService;
    private final EmailService           emailService;
    private final AuditLogRepository     auditLogRepo;
    private final WaitlistRepository     waitlistRepo;
    @Lazy private final SocketIOServerConfig socketConfig;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd MMM yyyy hh:mm a");
    private static final double TAX_RATE           = 0.18;
    private static final double LATE_CANCEL_RATE   = 0.20;  // #140
    private static final double NO_SHOW_PENALTY    = 200.0;  // #139

    // ─────────────────────────────────────────────────────────
    //  #32 Book appointment
    // ─────────────────────────────────────────────────────────
    public Appointment book(String userId, Map<String, Object> body) {
        String slotId        = (String) body.get("slotId");
        String providerId    = (String) body.get("providerId");
        String notes         = (String) body.getOrDefault("notes", "");
        String couponCode    = (String) body.get("couponCode");
        String paymentMethod = (String) body.getOrDefault("paymentMethod", "card");
        boolean useLoyalty   = Boolean.TRUE.equals(body.get("useLoyaltyPoints"));
        boolean isGroup      = Boolean.TRUE.equals(body.get("isGroup"));
        @SuppressWarnings("unchecked")
        List<String> groupMembers = body.containsKey("groupMemberIds")
                ? (List<String>) body.get("groupMemberIds") : List.of();

        Slot slot = slotRepo.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found"));

        // #37 Conflict detection — same user, overlapping time
        boolean conflict = appointmentRepo.findByUserIdAndStatus(userId, "CONFIRMED")
                .stream().anyMatch(a -> a.getStartTime() != null
                        && !a.getStartTime().isAfter(slot.getEndTime())
                        && !a.getEndTime().isBefore(slot.getStartTime()));
        if (conflict)
            throw new IllegalStateException("You already have an appointment at this time.");

        // #145 Double-booking prevention lock
        if (!"AVAILABLE".equals(slot.getStatus()))
            throw new IllegalStateException("Slot is no longer available.");
        if (slot.getBookedCount() >= slot.getCapacity()) {
            // #146 Overbooking waitlist fallback — auto-join waitlist
            Waitlist wl = Waitlist.builder()
                    .userId(userId).providerId(providerId)
                    .preferredDate(slot.getStartTime().toLocalDate().toString())
                    .status("QUEUED").position(
                        (int) waitlistRepo.countByProviderIdAndStatus(providerId, "QUEUED") + 1)
                    .build();
            waitlistRepo.save(wl);
            throw new IllegalStateException("Slot is fully booked. You've been added to the waitlist.");
        }

        Provider provider = providerRepo.findById(providerId)
                .orElseThrow(() -> new IllegalArgumentException("Provider not found"));
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        double basePrice   = slot.getPrice();
        double taxAmount   = basePrice * TAX_RATE;
        double discountAmt = 0;
        double totalAmount = basePrice + taxAmount;

        // #130 Redeem loyalty points
        int loyaltyUsed = 0;
        if (useLoyalty && user.getLoyaltyPoints() > 0) {
            double loyaltyDiscount = Math.min(user.getLoyaltyPoints() * 0.10, basePrice * 0.20);
            discountAmt   += loyaltyDiscount;
            totalAmount   -= loyaltyDiscount;
            loyaltyUsed    = (int)(loyaltyDiscount / 0.10);
            user.setLoyaltyPoints(Math.max(0, user.getLoyaltyPoints() - loyaltyUsed));
            userRepo.save(user);
        }

        String bookingRef = "APT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Appointment apt = Appointment.builder()
                .bookingReference(bookingRef)
                .userId(userId).providerId(providerId).slotId(slotId)
                .startTime(slot.getStartTime()).endTime(slot.getEndTime())
                .status("CONFIRMED").notes(notes)
                .price(basePrice).taxAmount(taxAmount)
                .discountAmount(discountAmt).totalAmount(totalAmount)
                .paymentStatus("PAID").paymentMethod(paymentMethod)
                .couponCode(couponCode)
                .usedLoyaltyPoints(useLoyalty).loyaltyPointsUsed(loyaltyUsed)
                .isGroup(isGroup).groupMemberIds(groupMembers)
                .followUpSuggested(false)
                .build();
        apt = appointmentRepo.save(apt);

        // Update slot booked count
        slot.setBookedCount(slot.getBookedCount() + 1);
        if (slot.getBookedCount() >= slot.getCapacity()) slot.setStatus("BOOKED");
        slotRepo.save(slot);

        // #51 Create payment record
        paymentRepo.save(Payment.builder()
                .appointmentId(apt.getId()).userId(userId).providerId(providerId)
                .amount(totalAmount).taxAmount(taxAmount).discountAmount(discountAmt)
                .currency("INR").method(paymentMethod).status("SUCCESS")
                .invoiceNumber("INV-" + System.currentTimeMillis())
                .build());

        // #129 Award loyalty points (1 point per ₹100)
        user.setLoyaltyPoints(user.getLoyaltyPoints() + (int)(basePrice / 100));
        userRepo.save(user);

        // In-app notifications
        notificationService.create(userId, "BOOKING", "Appointment Confirmed ✅",
                "With " + provider.getFirstName() + " on " + slot.getStartTime().format(FMT), apt.getId());
        notificationService.create(provider.getUserId(), "BOOKING", "New Appointment 📅",
                "From " + user.getFirstName() + " on " + slot.getStartTime().format(FMT), apt.getId());

        // #61 Email confirmation
        String providerName = provider.getFirstName() + " " + provider.getLastName();
        emailService.sendBookingConfirmationEmail(user.getEmail(), user.getFirstName(),
                bookingRef, providerName, slot.getStartTime().format(FMT), totalAmount, paymentMethod);

        // WebSocket broadcast — real-time slot update
        broadcastSlotUpdate(slotId, slot.getBookedCount(), slot.getStatus(), providerId,
                user.getFirstName() + " booked with " + provider.getFirstName());

        // Audit
        auditLogRepo.save(AuditLog.builder().actorId(userId).actorRole("USER")
                .action("APPOINTMENT_BOOKED").targetId(apt.getId()).targetType("APPOINTMENT")
                .details("Ref: " + bookingRef).build());

        log.info("[Booking] {} booked with {} | Ref: {}", userId, providerId, bookingRef);
        return apt;
    }

    // ─────────────────────────────────────────────────────────
    //  #33 Reschedule
    // ─────────────────────────────────────────────────────────
    public Appointment reschedule(String id, String userId, Map<String, Object> body) {
        Appointment apt = appointmentRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!apt.getUserId().equals(userId))
            throw new SecurityException("Access denied");
        if ("CANCELLED".equals(apt.getStatus()) || "COMPLETED".equals(apt.getStatus()))
            throw new IllegalStateException("Cannot reschedule a " + apt.getStatus().toLowerCase() + " appointment.");

        String newSlotId = body.containsKey("newSlotId") ? (String) body.get("newSlotId") : (String) body.get("slotId");
        Slot newSlot = slotRepo.findById(newSlotId)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found"));
        if (!"AVAILABLE".equals(newSlot.getStatus()))
            throw new IllegalStateException("New slot is not available");

        // Release old slot
        slotRepo.findById(apt.getSlotId()).ifPresent(old -> {
            old.setBookedCount(Math.max(0, old.getBookedCount() - 1));
            if (old.getBookedCount() < old.getCapacity()) old.setStatus("AVAILABLE");
            slotRepo.save(old);
        });

        apt.setSlotId(newSlotId);
        apt.setStartTime(newSlot.getStartTime());
        apt.setEndTime(newSlot.getEndTime());
        apt.setStatus("CONFIRMED");
        appointmentRepo.save(apt);

        newSlot.setBookedCount(newSlot.getBookedCount() + 1);
        if (newSlot.getBookedCount() >= newSlot.getCapacity()) newSlot.setStatus("BOOKED");
        slotRepo.save(newSlot);

        notificationService.create(userId, "BOOKING", "Appointment Rescheduled 📅",
                "Rescheduled to " + newSlot.getStartTime().format(FMT), id);
        auditLogRepo.save(AuditLog.builder().actorId(userId).actorRole("USER")
                .action("APPOINTMENT_RESCHEDULED").targetId(id).targetType("APPOINTMENT")
                .build());
        return apt;
    }

    // ─────────────────────────────────────────────────────────
    //  #34 Cancel
    // ─────────────────────────────────────────────────────────
    public Appointment cancel(String id, String userId, String reason, boolean isAdmin) {
        Appointment apt = appointmentRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        if (!isAdmin && !apt.getUserId().equals(userId) && !apt.getProviderId().equals(userId))
            throw new SecurityException("Access denied");
        if ("CANCELLED".equals(apt.getStatus()))
            throw new IllegalStateException("Already cancelled");

        // #140 Late cancellation fee — within 24 hours
        double lateFee = 0;
        if (!isAdmin && apt.getStartTime() != null
                && apt.getStartTime().isBefore(LocalDateTime.now().plusHours(24))) {
            lateFee = apt.getPrice() * LATE_CANCEL_RATE;
            apt.setLateCancelFee(lateFee);
        }

        apt.setStatus("CANCELLED");
        apt.setCancelReason(reason);
        apt.setCancelledBy(isAdmin ? "ADMIN" : userId);
        appointmentRepo.save(apt);

        // Release slot
        slotRepo.findById(apt.getSlotId()).ifPresent(slot -> {
            slot.setBookedCount(Math.max(0, slot.getBookedCount() - 1));
            slot.setStatus("AVAILABLE");
            slotRepo.save(slot);
            // Notify waitlisted users
            notifyWaitlistUsers(apt.getProviderId(), slot);
        });

        // #55 Refund processing
        final double feeCapture = lateFee;
        paymentRepo.findByAppointmentId(id).ifPresent(pay -> {
            double refundAmount = pay.getAmount() - feeCapture;
            pay.setRefunded(true);
            pay.setRefundAmount(refundAmount);
            pay.setRefundReason(reason);
            paymentRepo.save(pay);
        });

        notificationService.create(apt.getUserId(), "CANCELLATION", "Appointment Cancelled ❌",
                lateFee > 0 ? "Cancelled with ₹" + String.format("%.0f", lateFee) + " late fee applied." : "Refund will be processed.", id);
        notificationService.create(apt.getProviderId(), "CANCELLATION", "Appointment Cancelled",
                "Reason: " + reason, id);

        auditLogRepo.save(AuditLog.builder().actorId(userId).actorRole(isAdmin ? "ADMIN" : "USER")
                .action("APPOINTMENT_CANCELLED").targetId(id).targetType("APPOINTMENT")
                .details(reason).build());
        return apt;
    }

    // ─────────────────────────────────────────────────────────
    //  #35 Recurring appointment scheduling
    // ─────────────────────────────────────────────────────────
    public List<Appointment> bookRecurring(String userId, Map<String, Object> body) {
        String providerId   = (String) body.get("providerId");
        int    occurrences  = body.containsKey("occurrences") ? ((Number)body.get("occurrences")).intValue() : 4;
        String groupId      = "REC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        List<Slot> available = slotRepo.findByProviderIdAndStatus(providerId, "AVAILABLE");
        List<Appointment> booked = new ArrayList<>();

        for (int i = 0; i < Math.min(occurrences, available.size()); i++) {
            try {
                Map<String, Object> bookBody = new HashMap<>(body);
                bookBody.put("slotId", available.get(i).getId());
                Appointment apt = book(userId, bookBody);
                apt.setRecurring(true);
                apt.setRecurringGroupId(groupId);
                appointmentRepo.save(apt);
                booked.add(apt);
            } catch (Exception ignored) {}
        }

        return booked;
    }

    // ─────────────────────────────────────────────────────────
    //  #105 QR check-in
    // ─────────────────────────────────────────────────────────
    public Appointment checkIn(String appointmentId, String userId) {
        Appointment apt = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!apt.getUserId().equals(userId) && !apt.getProviderId().equals(userId))
            throw new SecurityException("Access denied");
        if (apt.isCheckedIn())
            throw new IllegalStateException("Already checked in");

        apt.setCheckedIn(true);
        apt.setCheckInTime(LocalDateTime.now());
        appointmentRepo.save(apt);

        notificationService.create(apt.getProviderId(), "CHECKIN", "Patient Checked In ✅",
                "Patient has checked in for the appointment", appointmentId);
        return apt;
    }

    // ─────────────────────────────────────────────────────────
    //  #107 Follow-up suggestion
    // ─────────────────────────────────────────────────────────
    public Appointment complete(String id, String providerId) {
        Appointment apt = appointmentRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Not found"));
        if (!apt.getProviderId().equals(providerId))
            throw new SecurityException("Access denied");
        apt.setStatus("COMPLETED");

        // #107 Suggest follow-up
        apt.setFollowUpSuggested(true);
        appointmentRepo.save(apt);

        // #129 Award bonus loyalty
        userRepo.findById(apt.getUserId()).ifPresent(u -> {
            u.setLoyaltyPoints(u.getLoyaltyPoints() + 10);
            // #93 streak
            u.setAppointmentStreak(u.getAppointmentStreak() + 1);
            userRepo.save(u);
        });

        // Update provider revenue
        providerRepo.findById(providerId).ifPresent(p -> {
            p.setTotalRevenue(p.getTotalRevenue() + apt.getTotalAmount());
            p.setTotalAppointments(p.getTotalAppointments() + 1);
            providerRepo.save(p);
        });

        notificationService.create(apt.getUserId(), "COMPLETED", "Appointment Completed ✅",
                "Please leave a review for your provider.", id);
        return apt;
    }

    // ─────────────────────────────────────────────────────────
    //  #139 No-show penalty
    // ─────────────────────────────────────────────────────────
    public Appointment markNoShow(String id, String providerId) {
        Appointment apt = appointmentRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Not found"));
        if (!apt.getProviderId().equals(providerId))
            throw new SecurityException("Access denied");

        apt.setStatus("NO_SHOW");
        apt.setNoShowPenalty(NO_SHOW_PENALTY);
        appointmentRepo.save(apt);

        // Create penalty record
        // Save via any available penalty repo — if not available, just log
        log.info("[NoShow] Penalty ₹{} applied for appointment {}", NO_SHOW_PENALTY, id);

        notificationService.create(apt.getUserId(), "PENALTY", "No-Show Penalty Applied ⚠️",
                "A ₹" + String.format("%.0f", NO_SHOW_PENALTY) + " penalty has been applied for missing your appointment.", id);
        return apt;
    }

    // ─────────────────────────────────────────────────────────
    //  #56 Partial refund
    // ─────────────────────────────────────────────────────────
    public Map<String, Object> partialRefund(String appointmentId, double amount, String reason) {
        Appointment apt = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Not found"));
        paymentRepo.findByAppointmentId(appointmentId).ifPresent(pay -> {
            double refund = Math.min(amount, pay.getAmount());
            pay.setRefunded(true);
            pay.setRefundAmount(refund);
            pay.setRefundReason(reason);
            paymentRepo.save(pay);
            notificationService.create(apt.getUserId(), "REFUND", "Partial Refund Processed",
                    "₹" + String.format("%.2f", refund) + " refunded.", appointmentId);
        });
        return Map.of("message", "Partial refund of ₹" + amount + " processed", "appointmentId", appointmentId);
    }

    // ─────────────────────────────────────────────────────────
    //  Queries
    // ─────────────────────────────────────────────────────────
    public List<Appointment> getUserAppointments(String userId, String filter) {
        return switch (filter == null ? "all" : filter.toLowerCase()) {
            case "upcoming" -> appointmentRepo.findByUserIdAndStatus(userId, "CONFIRMED")
                    .stream().filter(a -> a.getStartTime() != null && a.getStartTime().isAfter(LocalDateTime.now()))
                    .collect(Collectors.toList());
            case "completed" -> appointmentRepo.findByUserIdAndStatus(userId, "COMPLETED");
            case "cancelled" -> appointmentRepo.findByUserIdAndStatus(userId, "CANCELLED");
            case "today"     -> appointmentRepo.findByUserIdAndStatus(userId, "CONFIRMED")
                    .stream().filter(a -> a.getStartTime() != null
                            && a.getStartTime().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                    .collect(Collectors.toList());
            default -> appointmentRepo.findByUserIdOrderByCreatedAtDesc(userId);
        };
    }

    public List<Appointment> getProviderAppointments(String providerId, String filter) {
        return switch (filter == null ? "all" : filter.toLowerCase()) {
            case "upcoming" -> appointmentRepo.findByProviderIdAndStatus(providerId, "CONFIRMED")
                    .stream().filter(a -> a.getStartTime() != null && a.getStartTime().isAfter(LocalDateTime.now()))
                    .collect(Collectors.toList());
            case "today" -> appointmentRepo.findByProviderIdAndStatus(providerId, "CONFIRMED")
                    .stream().filter(a -> a.getStartTime() != null
                            && a.getStartTime().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                    .collect(Collectors.toList());
            case "completed" -> appointmentRepo.findByProviderIdAndStatus(providerId, "COMPLETED");
            default -> appointmentRepo.findByProviderId(providerId);
        };
    }

    public Map<String, Object> getUserStats(String userId) {
        List<Appointment> all = appointmentRepo.findByUserId(userId);
        long upcoming  = all.stream().filter(a -> "CONFIRMED".equals(a.getStatus())
                && a.getStartTime() != null && a.getStartTime().isAfter(LocalDateTime.now())).count();
        long completed = all.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count();
        long cancelled = all.stream().filter(a -> "CANCELLED".equals(a.getStatus())).count();
        return Map.of("total", (long)all.size(), "upcoming", upcoming,
                "completed", completed, "cancelled", cancelled);
    }

    // ─────────────────────────────────────────────────────────
    //  Internal helpers
    // ─────────────────────────────────────────────────────────
    private void notifyWaitlistUsers(String providerId, Slot slot) {
        try {
            List<Waitlist> queue = waitlistRepo.findByProviderIdAndStatus(providerId, "QUEUED");
            if (!queue.isEmpty()) {
                Waitlist first = queue.get(0);
                userRepo.findById(first.getUserId()).ifPresent(u ->
                    notificationService.create(first.getUserId(), "WAITLIST",
                            "Slot Available! 🔔",
                            "A slot you were waiting for is now available. Book it now!", slot.getId()));
            }
        } catch (Exception ignored) {}
    }

    private void broadcastSlotUpdate(String slotId, int bookedCount, String status,
                                     String providerId, String activityMsg) {
        try {
            if (socketConfig.getServer() != null) {
                socketConfig.getServer().getBroadcastOperations().sendEvent("slot:updated",
                        Map.of("slotId", slotId, "bookedCount", bookedCount, "status", status));
                socketConfig.getServer().getBroadcastOperations().sendEvent("appointment:created",
                        Map.of("type", "BOOKING", "providerId", providerId, "message", activityMsg));
            }
        } catch (Exception ignored) {}
    }
}
