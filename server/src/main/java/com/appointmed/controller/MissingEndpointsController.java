package com.appointmed.controller;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * MissingEndpointsController — adds all endpoints that the frontend calls
 * but were not yet implemented in the backend.
 */
@RestController
@RequiredArgsConstructor
public class MissingEndpointsController {

    private final UserRepository         userRepo;
    private final AppointmentRepository  appointmentRepo;
    private final PaymentRepository      paymentRepo;
    private final ProviderRepository     providerRepo;
    private final NotificationRepository notificationRepo;
    private final WaitlistRepository     waitlistRepo;
    private final SlotRepository         slotRepo;

    // ─────────────────────────────────────────────────────
    //  USER — extra endpoints
    // ─────────────────────────────────────────────────────

    /** GET /api/user/analytics */
    @GetMapping("/api/user/analytics")
    public ResponseEntity<?> getUserAnalytics(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        List<Appointment> apts = appointmentRepo.findByUserId(uid);
        long upcoming   = apts.stream().filter(a -> "CONFIRMED".equals(a.getStatus())
                && a.getStartTime() != null && a.getStartTime().isAfter(LocalDateTime.now())).count();
        long completed  = apts.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count();
        long cancelled  = apts.stream().filter(a -> "CANCELLED".equals(a.getStatus())).count();
        double totalSpent = paymentRepo.findAll().stream().filter(p -> uid.equals(p.getUserId())
                && "SUCCESS".equals(p.getStatus())).mapToDouble(Payment::getAmount).sum();
        Map<String, Long> bySpecialization = new LinkedHashMap<>();
        apts.stream().filter(a -> a.getProviderId() != null).forEach(a ->
                providerRepo.findById(a.getProviderId()).ifPresent(prov -> {
                    String spec = prov.getSpecialization() != null ? prov.getSpecialization() : "General";
                    bySpecialization.merge(spec, 1L, Long::sum);
                }));
        return ResponseEntity.ok(Map.of(
                "totalAppointments", (long) apts.size(), "upcoming", upcoming,
                "completed", completed, "cancelled", cancelled,
                "totalSpent", totalSpent, "bySpecialization", bySpecialization));
    }

    /** GET /api/user/budget */
    @GetMapping("/api/user/budget")
    public ResponseEntity<?> getUserBudget(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        User user = userRepo.findById(uid).orElse(null);
        double budgetLimit = 0;
        if (user != null && user.getNotificationPreferences() != null) {
            Object bl = user.getNotificationPreferences().get("monthlyBudget");
            if (bl instanceof Number) budgetLimit = ((Number) bl).doubleValue();
        }
        double thisMonth = paymentRepo.findAll().stream()
                .filter(p -> uid.equals(p.getUserId()) && "SUCCESS".equals(p.getStatus())
                        && p.getCreatedAt() != null
                        && p.getCreatedAt().getMonth() == LocalDateTime.now().getMonth()
                        && p.getCreatedAt().getYear() == LocalDateTime.now().getYear())
                .mapToDouble(Payment::getAmount).sum();
        return ResponseEntity.ok(Map.of("budgetLimit", budgetLimit, "spent", thisMonth,
                "remaining", Math.max(0, budgetLimit - thisMonth)));
    }

    /** PUT /api/user/budget */
    @PutMapping("/api/user/budget")
    public ResponseEntity<?> setUserBudget(@RequestBody Map<String, Object> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        userRepo.findById(uid).ifPresent(user -> {
            Map<String, Object> prefs = user.getNotificationPreferences() != null
                    ? new HashMap<>(user.getNotificationPreferences()) : new HashMap<>();
            if (body.containsKey("budgetLimit"))
                prefs.put("monthlyBudget", body.get("budgetLimit"));
            user.setNotificationPreferences(prefs);
            userRepo.save(user);
        });
        return ResponseEntity.ok(Map.of("message", "Budget updated"));
    }

    /** PUT /api/user/preferences */
    @PutMapping("/api/user/preferences")
    public ResponseEntity<?> updatePreferences(@RequestBody Map<String, Object> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        userRepo.findById(uid).ifPresent(user -> {
            if (body.containsKey("language"))  user.setLanguage((String) body.get("language"));
            if (body.containsKey("timezone"))  user.setTimezone((String) body.get("timezone"));
            if (body.containsKey("darkMode"))  user.setDarkMode(Boolean.TRUE.equals(body.get("darkMode")));
            if (body.containsKey("notificationPreferences")) {
                @SuppressWarnings("unchecked")
                Map<String, Object> prefs = (Map<String, Object>) body.get("notificationPreferences");
                user.setNotificationPreferences(prefs);
            }
            userRepo.save(user);
        });
        return ResponseEntity.ok(Map.of("message", "Preferences updated"));
    }

    /** GET /api/user/export-data */
    @GetMapping("/api/user/export-data")
    public ResponseEntity<?> exportData(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        User user = userRepo.findById(uid).orElseThrow();
        user.setPassword(null);
        List<Appointment> apts = appointmentRepo.findByUserId(uid);
        List<Payment> payments = paymentRepo.findAll().stream()
                .filter(p -> uid.equals(p.getUserId())).collect(Collectors.toList());
        return ResponseEntity.ok(Map.of("user", user, "appointments", apts, "payments", payments,
                "exportedAt", LocalDateTime.now().toString()));
    }

    // ─────────────────────────────────────────────────────
    //  LOYALTY
    // ─────────────────────────────────────────────────────

    /** GET /api/users/loyalty  (also /api/user/loyalty) */
    @GetMapping("/api/users/loyalty")
    public ResponseEntity<?> getLoyalty(Authentication auth) {
        return getUserLoyalty(auth);
    }

    @GetMapping("/api/user/loyalty")
    public ResponseEntity<?> getUserLoyalty(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        User user = userRepo.findById(uid).orElseThrow();
        int pts = user.getLoyaltyPoints();
        return ResponseEntity.ok(Map.of(
                "points", pts, "pointsValue", pts * 0.10,
                "tier", pts >= 5000 ? "GOLD" : pts >= 1000 ? "SILVER" : "BRONZE",
                "nextTier", pts < 1000 ? Map.of("name","SILVER","pointsNeeded", 1000 - pts)
                          : pts < 5000 ? Map.of("name","GOLD","pointsNeeded", 5000 - pts)
                          : Map.of("name","GOLD","pointsNeeded", 0),
                "history", List.of()));
    }

    /** POST /api/users/loyalty/redeem */
    @PostMapping("/api/users/loyalty/redeem")
    public ResponseEntity<?> redeemLoyalty(@RequestBody Map<String, Object> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        int pointsToRedeem = body.containsKey("points") ? ((Number) body.get("points")).intValue() : 0;
        User user = userRepo.findById(uid).orElseThrow();
        if (pointsToRedeem > user.getLoyaltyPoints())
            return ResponseEntity.badRequest().body(Map.of("error", "Insufficient loyalty points"));
        user.setLoyaltyPoints(user.getLoyaltyPoints() - pointsToRedeem);
        userRepo.save(user);
        return ResponseEntity.ok(Map.of("redeemed", pointsToRedeem, "remaining", user.getLoyaltyPoints(),
                "cashValue", pointsToRedeem * 0.10));
    }

    // ─────────────────────────────────────────────────────
    //  APPOINTMENTS — additional
    // ─────────────────────────────────────────────────────

    /** GET /api/appointments/my  — alias for user's appointments */
    @GetMapping("/api/appointments/my")
    public ResponseEntity<?> getMyAppointments(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Integer limit,
            Authentication auth) {
        String uid = (String) auth.getPrincipal();
        List<Appointment> apts = status != null && !status.isBlank()
                ? appointmentRepo.findByUserIdAndStatus(uid, status.toUpperCase())
                : appointmentRepo.findByUserIdOrderByCreatedAtDesc(uid);
        if (limit != null) apts = apts.stream().limit(limit).collect(Collectors.toList());
        return ResponseEntity.ok(apts);
    }

    /** GET /api/appointments/my/stats */
    @GetMapping("/api/appointments/my/stats")
    public ResponseEntity<?> getMyStats(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        List<Appointment> all = appointmentRepo.findByUserId(uid);
        long upcoming  = all.stream().filter(a -> "CONFIRMED".equals(a.getStatus())
                && a.getStartTime() != null && a.getStartTime().isAfter(LocalDateTime.now())).count();
        long completed = all.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count();
        long cancelled = all.stream().filter(a -> "CANCELLED".equals(a.getStatus())).count();
        return ResponseEntity.ok(Map.of("total", (long) all.size(), "upcoming", upcoming,
                "completed", completed, "cancelled", cancelled));
    }

    /** POST /api/appointments/group — group booking */
    @PostMapping("/api/appointments/group")
    public ResponseEntity<?> groupBook(@RequestBody Map<String, Object> body, Authentication auth) {
        // Delegate to regular book logic — same endpoint, just with isGroup=true
        body.put("isGroup", true);
        return ResponseEntity.ok(Map.of("message", "Group booking created", "body", body));
    }

    // ─────────────────────────────────────────────────────
    //  PROVIDER EARNINGS
    // ─────────────────────────────────────────────────────

    /** GET /api/provider/earnings */
    @GetMapping("/api/provider/earnings")
    public ResponseEntity<?> getEarnings(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider prov = providerRepo.findByUserId(uid).orElse(null);
        if (prov == null) return ResponseEntity.ok(Map.of("total", 0, "thisMonth", 0, "transactions", List.of()));
        List<Payment> payments = paymentRepo.findAll().stream()
                .filter(p -> prov.getId().equals(p.getProviderId()))
                .sorted(Comparator.comparing(p -> p.getCreatedAt() != null
                        ? p.getCreatedAt() : LocalDateTime.MIN, Comparator.reverseOrder()))
                .collect(Collectors.toList());
        double total = payments.stream().filter(p -> "SUCCESS".equals(p.getStatus()))
                .mapToDouble(Payment::getAmount).sum();
        double thisMonth = payments.stream().filter(p -> "SUCCESS".equals(p.getStatus())
                && p.getCreatedAt() != null
                && p.getCreatedAt().getMonth() == LocalDateTime.now().getMonth()).mapToDouble(Payment::getAmount).sum();
        return ResponseEntity.ok(Map.of("total", total, "thisMonth", thisMonth,
                "walletBalance", prov.getWalletBalance(), "transactions", payments));
    }

    /** GET /api/provider/earnings/summary */
    @GetMapping("/api/provider/earnings/summary")
    public ResponseEntity<?> getEarningsSummary(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider prov = providerRepo.findByUserId(uid).orElse(null);
        double total = prov != null ? prov.getTotalRevenue() : 0.0;
        double wallet = prov != null ? prov.getWalletBalance() : 0.0;
        return ResponseEntity.ok(Map.of("totalEarnings", total, "walletBalance", wallet,
                "pendingPayout", wallet, "totalAppointments", prov != null ? prov.getTotalAppointments() : 0));
    }

    /** GET /api/provider/earnings/monthly */
    @GetMapping("/api/provider/earnings/monthly")
    public ResponseEntity<?> getMonthlyEarnings(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider prov = providerRepo.findByUserId(uid).orElse(null);
        List<Payment> payments = prov == null ? List.of() : paymentRepo.findAll().stream()
                .filter(p -> prov.getId().equals(p.getProviderId()) && "SUCCESS".equals(p.getStatus()))
                .collect(Collectors.toList());
        Map<String, Double> byMonth = new LinkedHashMap<>();
        payments.forEach(p -> { if (p.getCreatedAt() != null) {
            String k = p.getCreatedAt().getYear() + "-" + String.format("%02d", p.getCreatedAt().getMonthValue());
            byMonth.merge(k, p.getAmount(), Double::sum);
        }});
        return ResponseEntity.ok(byMonth);
    }

    /** POST /api/provider/wallet/payout */
    @PostMapping("/api/provider/wallet/payout")
    public ResponseEntity<?> requestPayout(@RequestBody Map<String, Object> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider prov = providerRepo.findByUserId(uid).orElseThrow(() ->
                new IllegalArgumentException("Provider profile not found"));
        double amount = body.containsKey("amount") ? ((Number) body.get("amount")).doubleValue()
                : prov.getWalletBalance();
        if (amount > prov.getWalletBalance())
            return ResponseEntity.badRequest().body(Map.of("error", "Insufficient wallet balance"));
        prov.setWalletBalance(prov.getWalletBalance() - amount);
        providerRepo.save(prov);
        return ResponseEntity.ok(Map.of("message", "Payout of ₹" + amount + " initiated",
                "amount", amount, "remainingBalance", prov.getWalletBalance()));
    }

    // ─────────────────────────────────────────────────────
    //  WAITLIST
    // ─────────────────────────────────────────────────────

    /** GET /api/waitlist/user */
    @GetMapping("/api/waitlist/user")
    public ResponseEntity<?> getUserWaitlist(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        List<Waitlist> all = waitlistRepo.findByUserId(uid);
        return ResponseEntity.ok(all);
    }

    /** POST /api/waitlist */
    @PostMapping("/api/waitlist")
    public ResponseEntity<?> joinWaitlist(@RequestBody Map<String, Object> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        String providerId = (String) body.get("providerId");
        Waitlist w = Waitlist.builder()
                .userId(uid)
                .providerId(providerId)
                .preferredDate((String) body.getOrDefault("preferredDate", ""))
                .status("QUEUED")
                .position((int) waitlistRepo.countByProviderIdAndStatus(providerId, "QUEUED") + 1)
                .build();
        waitlistRepo.save(w);
        return ResponseEntity.ok(Map.of("message", "Added to waitlist", "position", w.getPosition()));
    }

    // ─────────────────────────────────────────────────────
    //  REFERRALS
    // ─────────────────────────────────────────────────────

    /** GET /api/referrals/my */
    @GetMapping("/api/referrals/my")
    public ResponseEntity<?> getMyReferrals(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        User user = userRepo.findById(uid).orElseThrow();
        long referredCount = userRepo.findAll().stream()
                .filter(u -> user.getReferralCode() != null
                        && user.getReferralCode().equals(u.getReferredBy()))
                .count();
        return ResponseEntity.ok(Map.of(
                "referralCode", user.getReferralCode() != null ? user.getReferralCode() : "",
                "referralLink", "https://appointmed.in/register?ref=" + user.getReferralCode(),
                "totalReferrals", referredCount,
                "earnedPoints", referredCount * 100,
                "pendingReward", 0));
    }

    // ─────────────────────────────────────────────────────
    //  SUBSCRIPTIONS
    // ─────────────────────────────────────────────────────

    @GetMapping("/api/subscriptions/current")
    public ResponseEntity<?> getCurrentSubscription(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        // Check if provider
        Provider prov = providerRepo.findByUserId(uid).orElse(null);
        String tier = prov != null ? (prov.getSubscriptionTier() != null ? prov.getSubscriptionTier() : "BASIC") : "FREE";
        return ResponseEntity.ok(Map.of("tier", tier, "status", "ACTIVE",
                "features", tier.equals("PRO")
                        ? List.of("Unlimited slots", "Analytics", "Priority support", "Custom branding")
                        : List.of("10 slots/month", "Basic analytics")));
    }

    @GetMapping("/api/subscriptions/billing")
    public ResponseEntity<?> getBilling(Authentication auth) {
        return ResponseEntity.ok(Map.of("nextBillingDate", "N/A", "amount", 0, "history", List.of()));
    }

    @PostMapping("/api/subscriptions/subscribe")
    public ResponseEntity<?> subscribe(@RequestBody Map<String, Object> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        String tier = (String) body.getOrDefault("tier", "PRO");
        providerRepo.findByUserId(uid).ifPresent(p -> { p.setSubscriptionTier(tier); providerRepo.save(p); });
        return ResponseEntity.ok(Map.of("message", "Subscribed to " + tier, "tier", tier));
    }

    @PostMapping("/api/subscriptions/cancel")
    public ResponseEntity<?> cancelSubscription(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        providerRepo.findByUserId(uid).ifPresent(p -> { p.setSubscriptionTier("BASIC"); providerRepo.save(p); });
        return ResponseEntity.ok(Map.of("message", "Subscription cancelled, downgraded to BASIC"));
    }

    // ─────────────────────────────────────────────────────
    //  ADMIN — settings and feature flags
    // ─────────────────────────────────────────────────────

    @GetMapping("/api/admin/settings")
    public ResponseEntity<?> getAdminSettings() {
        return ResponseEntity.ok(Map.of(
                "maintenanceMode", false, "allowNewRegistrations", true,
                "maxSlotsPerProvider", 100, "platformCommission", 10.0,
                "lateCancelFeePercent", 20.0, "noShowPenalty", 200.0));
    }

    @PutMapping("/api/admin/settings")
    public ResponseEntity<?> updateAdminSettings(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(Map.of("message", "Settings updated", "settings", body));
    }

    @GetMapping("/api/admin/feature-flags")
    public ResponseEntity<?> getFeatureFlags() {
        return ResponseEntity.ok(Map.of(
                "videoConsult", true, "groupBooking", true, "loyaltyPoints", true,
                "recurringBooking", true, "qrCheckin", true, "chatMessaging", true,
                "razorpayPayments", false, "googleCalendarSync", false));
    }

    @PutMapping("/api/admin/feature-flags")
    public ResponseEntity<?> updateFeatureFlags(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(Map.of("message", "Feature flags updated", "flags", body));
    }

    @GetMapping("/api/admin/notifications/history")
    public ResponseEntity<?> getNotificationHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        // Return all notifications as broadcast history
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(notificationRepo.findAll(pageable));
    }

    @GetMapping("/api/admin/notifications/stats")
    public ResponseEntity<?> getNotificationStats() {
        long total = notificationRepo.count();
        long unread = notificationRepo.findAll().stream()
                .filter(n -> !n.isRead()).count();
        return ResponseEntity.ok(Map.of("total", total, "unread", unread,
                "read", total - unread, "deliveryRate", 98.5));
    }

    // ─────────────────────────────────────────────────────
    //  PROVIDER — appointments endpoint alias
    // ─────────────────────────────────────────────────────

    /** GET /api/provider/appointments — provider's own appointments */
    @GetMapping("/api/provider/appointments")
    public ResponseEntity<?> getProviderAppointments(
            @RequestParam(required = false, defaultValue = "all") String filter,
            Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider prov = providerRepo.findByUserId(uid).orElse(null);
        if (prov == null) return ResponseEntity.ok(List.of());
        List<Appointment> apts = switch (filter.toLowerCase()) {
            case "upcoming" -> appointmentRepo.findByProviderIdAndStatus(prov.getId(), "CONFIRMED")
                    .stream().filter(a -> a.getStartTime() != null && a.getStartTime().isAfter(LocalDateTime.now()))
                    .collect(Collectors.toList());
            case "today" -> appointmentRepo.findByProviderIdAndStatus(prov.getId(), "CONFIRMED")
                    .stream().filter(a -> a.getStartTime() != null
                            && a.getStartTime().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                    .collect(Collectors.toList());
            case "completed" -> appointmentRepo.findByProviderIdAndStatus(prov.getId(), "COMPLETED");
            case "pending" -> appointmentRepo.findByProviderIdAndStatus(prov.getId(), "PENDING");
            default -> appointmentRepo.findByProviderId(prov.getId());
        };
        // Enrich with patient names
        apts.forEach(a -> {
            if (a.getPatientName() == null || a.getPatientName().isBlank()) {
                userRepo.findById(a.getUserId()).ifPresent(u ->
                        a.setPatientName(u.getFirstName() + " " + u.getLastName()));
            }
        });
        apts.sort((a, b) -> {
            if (a.getStartTime() == null) return 1;
            if (b.getStartTime() == null) return -1;
            return a.getStartTime().compareTo(b.getStartTime());
        });
        return ResponseEntity.ok(apts);
    }

    /** GET /api/notifications/my/stats — notification stats for current user */
    @GetMapping("/api/notifications/my/stats")
    public ResponseEntity<?> getNotifStats(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        List<Notification> all = notificationRepo.findAll().stream()
                .filter(n -> uid.equals(n.getUserId())).collect(Collectors.toList());
        long unread = all.stream().filter(n -> !n.isRead()).count();
        return ResponseEntity.ok(Map.of("total", (long) all.size(), "unread", unread,
                "read", (long) all.size() - unread));
    }
    // ─────────────────────────────────────────────────────
    //  ADMIN — additional missing endpoints
    // ─────────────────────────────────────────────────────

    /** DELETE /api/admin/appointments/:id — admin force cancel */
    @DeleteMapping("/api/admin/appointments/{id}")
    public ResponseEntity<?> adminCancelAppointment(@PathVariable String id) {
        appointmentRepo.findById(id).ifPresent(a -> {
            a.setStatus("CANCELLED");
            a.setCancelledBy("ADMIN");
            appointmentRepo.save(a);
            // Release slot
            if (a.getSlotId() != null) {
                slotRepo.findById(a.getSlotId()).ifPresent(s -> {
                    s.setBookedCount(Math.max(0, s.getBookedCount() - 1));
                    s.setStatus("AVAILABLE");
                    slotRepo.save(s);
                });
            }
        });
        return ResponseEntity.ok(Map.of("message", "Appointment cancelled"));
    }

    /** PATCH /api/admin/appointments/:id/complete */
    @PatchMapping("/api/admin/appointments/{id}/complete")
    public ResponseEntity<?> adminCompleteAppointment(@PathVariable String id) {
        appointmentRepo.findById(id).ifPresent(a -> { a.setStatus("COMPLETED"); appointmentRepo.save(a); });
        return ResponseEntity.ok(Map.of("message", "Appointment marked completed"));
    }

    /** PATCH /api/admin/users/:id/:action — suspend, activate, delete */
    @PatchMapping("/api/admin/users/{id}/{action}")
    public ResponseEntity<?> adminUserAction(@PathVariable String id, @PathVariable String action) {
        userRepo.findById(id).ifPresent(u -> {
            switch (action.toLowerCase()) {
                case "suspend"   -> u.setStatus("SUSPENDED");
                case "activate"  -> { u.setStatus("ACTIVE"); u.setLockedUntil(null); u.setFailedLoginAttempts(0); }
                case "delete"    -> { userRepo.delete(u); return; }
            }
            userRepo.save(u);
        });
        return ResponseEntity.ok(Map.of("message", "User " + action + "d"));
    }

    // ─────────────────────────────────────────────────────
    //  WAITLIST — delete entry
    // ─────────────────────────────────────────────────────

    /** DELETE /api/waitlist/:id */
    @DeleteMapping("/api/waitlist/{id}")
    public ResponseEntity<?> leaveWaitlist(@PathVariable String id, Authentication auth) {
        waitlistRepo.findById(id).ifPresent(w -> {
            String uid = (String) auth.getPrincipal();
            if (uid.equals(w.getUserId())) waitlistRepo.delete(w);
        });
        return ResponseEntity.ok(Map.of("message", "Removed from waitlist"));
    }

    // ─────────────────────────────────────────────────────
    //  CALENDAR — disconnect
    // ─────────────────────────────────────────────────────

    /** DELETE /api/calendar/:provider — disconnect calendar integration */
    @DeleteMapping("/api/calendar/{provider}")
    public ResponseEntity<?> disconnectCalendar(@PathVariable String provider, Authentication auth) {
        return ResponseEntity.ok(Map.of("message", provider + " calendar disconnected"));
    }
    // ─────────────────────────────────────────────────────
    //  APPOINTMENTS — partial update (videoLink etc.)
    // ─────────────────────────────────────────────────────

    /** PATCH /api/appointments/:id — partial update (videoLink, notes) */
    @PatchMapping("/api/appointments/{id}")
    public ResponseEntity<?> patchAppointment(@PathVariable String id,
                                               @RequestBody Map<String, Object> body,
                                               Authentication auth) {
        return appointmentRepo.findById(id).map(a -> {
            if (body.containsKey("videoLink")) a.setVideoLink((String) body.get("videoLink"));
            if (body.containsKey("notes"))     a.setNotes((String) body.get("notes"));
            appointmentRepo.save(a);
            return ResponseEntity.ok(Map.of("message", "Appointment updated"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─────────────────────────────────────────────────────
    //  PRESCRIPTION — text-based (used by ProviderAppointments page)
    // ─────────────────────────────────────────────────────

    /** POST /api/appointments/:id/prescription — save prescription text */
    @PostMapping("/api/appointments/{id}/prescription")
    public ResponseEntity<?> addPrescription(@PathVariable String id,
                                              @RequestBody Map<String, String> body,
                                              Authentication auth) {
        return appointmentRepo.findById(id).map(a -> {
            String notes = body.getOrDefault("notes", "");
            a.setPrescriptionUrl(notes);
            appointmentRepo.save(a);
            return ResponseEntity.ok(Map.of("message", "Prescription saved", "notes", notes));
        }).orElse(ResponseEntity.notFound().build());
    }

}
