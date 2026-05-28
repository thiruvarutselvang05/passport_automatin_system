package com.appointmed.controller;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * AdminController — Admin REST APIs.
 *
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  Mandatory admin API (per specification):                   ║
 * ║  GET /api/admin/appointments — view ALL bookings            ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * Full admin surface:
 *   GET  /api/admin/stats           — platform dashboard stats
 *   GET  /api/admin/users           — list all users
 *   PUT  /api/admin/users/:id       — update user (suspend/activate)
 *   DELETE /api/admin/users/:id     — delete user
 *   GET  /api/admin/providers       — list all providers
 *   PUT  /api/admin/providers/:id/approve   — approve provider
 *   PUT  /api/admin/providers/:id/suspend   — suspend provider
 *   GET  /api/admin/appointments    — view ALL bookings (mandatory)
 *   PUT  /api/admin/appointments/:id/cancel — admin cancel
 *   GET  /api/admin/audit           — audit log
 *   GET  /api/admin/notifications   — send platform notifications
 *
 * Requires: ADMIN role (enforced by SecurityConfig)
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository        userRepo;
    private final ProviderRepository    providerRepo;
    private final AppointmentRepository appointmentRepo;
    private final AuditLogRepository    auditLogRepo;
    private final NotificationService   notificationService;
    private final AppointmentService    appointmentService;
    private final AdminService          adminService;

    // ══════════════════════════════════════════════════════
    //  GET /api/admin/stats — platform overview
    // ══════════════════════════════════════════════════════

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalUsers       = userRepo.count();
        long totalProviders   = providerRepo.count();
        long totalAppointments= appointmentRepo.count();
        long confirmedToday   = appointmentRepo.findAll().stream()
                .filter(a -> "CONFIRMED".equals(a.getStatus())
                        && a.getStartTime() != null
                        && a.getStartTime().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                .count();
        long pendingProviders = providerRepo.findAll().stream()
                .filter(p -> !p.isApproved() || "PENDING".equals(p.getStatus()))
                .count();
        double totalRevenue   = appointmentRepo.findAll().stream()
                .filter(a -> "COMPLETED".equals(a.getStatus()) || "CONFIRMED".equals(a.getStatus()))
                .mapToDouble(Appointment::getTotalAmount).sum();
        long cancelledCount   = appointmentRepo.countByStatus("CANCELLED");
        long completedCount   = appointmentRepo.countByStatus("COMPLETED");

        return ResponseEntity.ok(Map.of(
                "totalUsers",        totalUsers,
                "totalProviders",    totalProviders,
                "totalAppointments", totalAppointments,
                "confirmedToday",    confirmedToday,
                "pendingProviders",  pendingProviders,
                "totalRevenue",      totalRevenue,
                "cancelledCount",    cancelledCount,
                "completedCount",    completedCount
        ));
    }

    // ══════════════════════════════════════════════════════
    //  GET /api/admin/appointments — view ALL bookings
    //  (MANDATORY API per specification)
    // ══════════════════════════════════════════════════════

    /**
     * Admin view of ALL appointments across all users and providers.
     *
     * Query params (all optional):
     *   status     — filter by status (PENDING|CONFIRMED|COMPLETED|CANCELLED|NO_SHOW)
     *   userId     — filter by patient user ID
     *   providerId — filter by provider ID
     *   date       — filter by date (YYYY-MM-DD)
     *   page       — page number (default 0)
     *   size       — page size (default 20)
     *
     * Response includes pagination metadata.
     */
    @GetMapping("/appointments")
    public ResponseEntity<?> getAllAppointments(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) String providerId,
            @RequestParam(required = false) String date,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        List<Appointment> all = appointmentRepo.findAll();

        // Apply filters
        if (status != null && !status.isBlank())
            all = all.stream().filter(a -> status.equalsIgnoreCase(a.getStatus()))
                    .collect(Collectors.toList());
        if (userId != null && !userId.isBlank())
            all = all.stream().filter(a -> userId.equals(a.getUserId()))
                    .collect(Collectors.toList());
        if (providerId != null && !providerId.isBlank())
            all = all.stream().filter(a -> providerId.equals(a.getProviderId()))
                    .collect(Collectors.toList());
        if (date != null && !date.isBlank()) {
            java.time.LocalDate d = java.time.LocalDate.parse(date);
            all = all.stream()
                    .filter(a -> a.getStartTime() != null &&
                                 a.getStartTime().toLocalDate().equals(d))
                    .collect(Collectors.toList());
        }

        // Sort by createdAt DESC
        all.sort((a, b) -> b.getCreatedAt() != null && a.getCreatedAt() != null
                ? b.getCreatedAt().compareTo(a.getCreatedAt()) : 0);

        // Enrich appointments with patient names
        all.forEach(a -> {
            if (a.getPatientName() == null || a.getPatientName().isBlank()) {
                userRepo.findById(a.getUserId()).ifPresent(u ->
                        a.setPatientName(u.getFirstName() + " " + u.getLastName()));
            }
        });

        int total = all.size();
        int from  = Math.min(page * size, total);
        int to    = Math.min(from + size, total);

        return ResponseEntity.ok(Map.of(
                "content",       all.subList(from, to),
                "totalElements", total,
                "page",          page,
                "size",          size,
                "totalPages",    (int) Math.ceil((double) total / size),
                "statusSummary", Map.of(
                    "pending",   all.stream().filter(a -> "PENDING".equals(a.getStatus())).count(),
                    "confirmed", all.stream().filter(a -> "CONFIRMED".equals(a.getStatus())).count(),
                    "completed", all.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count(),
                    "cancelled", all.stream().filter(a -> "CANCELLED".equals(a.getStatus())).count()
                )
        ));
    }

    /**
     * GET /api/admin/appointments/:id — get single appointment (admin)
     */
    @GetMapping("/appointments/{id}")
    public ResponseEntity<?> getAppointmentById(@PathVariable String id) {
        return appointmentRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * PUT /api/admin/appointments/:id/cancel — admin forcefully cancels an appointment
     */
    @PutMapping("/appointments/{id}/cancel")
    public ResponseEntity<?> adminCancelAppointment(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication auth) {
        try {
            String reason = body != null ? body.getOrDefault("reason", "Cancelled by admin") : "Cancelled by admin";
            Appointment cancelled = appointmentService.cancel(id, (String) auth.getPrincipal(), reason, true);
            return ResponseEntity.ok(cancelled);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ══════════════════════════════════════════════════════
    //  GET /api/admin/users — list all users
    // ══════════════════════════════════════════════════════

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        List<User> all = userRepo.findAll();

        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            all = all.stream().filter(u ->
                    (u.getEmail() != null && u.getEmail().toLowerCase().contains(q)) ||
                    (u.getFirstName() != null && u.getFirstName().toLowerCase().contains(q)) ||
                    (u.getLastName() != null && u.getLastName().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }
        if (role != null && !role.isBlank())
            all = all.stream().filter(u -> role.equalsIgnoreCase(u.getRole()))
                    .collect(Collectors.toList());
        if (status != null && !status.isBlank())
            all = all.stream().filter(u -> status.equalsIgnoreCase(u.getStatus()))
                    .collect(Collectors.toList());

        // Hide passwords
        all.forEach(u -> u.setPassword(null));

        int total = all.size();
        int from  = Math.min(page * size, total);
        int to    = Math.min(from + size, total);

        return ResponseEntity.ok(Map.of(
                "content",       all.subList(from, to),
                "totalElements", total,
                "page", page, "size", size,
                "totalPages",    (int) Math.ceil((double) total / size)
        ));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUser(@PathVariable String id) {
        return userRepo.findById(id)
                .map(u -> { u.setPassword(null); return ResponseEntity.ok(u); })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable String id,
            @RequestBody Map<String, Object> updates) {
        User user = userRepo.findById(id)
                .orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        if (updates.containsKey("status"))    user.setStatus((String) updates.get("status"));
        if (updates.containsKey("role"))      user.setRole((String) updates.get("role"));
        if (updates.containsKey("firstName")) user.setFirstName((String) updates.get("firstName"));
        if (updates.containsKey("lastName"))  user.setLastName((String) updates.get("lastName"));

        user = userRepo.save(user);
        user.setPassword(null);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id, Authentication auth) {
        try {
            adminService.deleteUser(id, (String) auth.getPrincipal());
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/users/{id}/suspend")
    public ResponseEntity<?> suspendUser(@PathVariable String id) {
        userRepo.findById(id).ifPresent(u -> { u.setStatus("SUSPENDED"); userRepo.save(u); });
        return ResponseEntity.ok(Map.of("message", "User suspended"));
    }

    @PutMapping("/users/{id}/activate")
    public ResponseEntity<?> activateUser(@PathVariable String id) {
        userRepo.findById(id).ifPresent(u -> { u.setStatus("ACTIVE"); userRepo.save(u); });
        return ResponseEntity.ok(Map.of("message", "User activated"));
    }

    // ══════════════════════════════════════════════════════
    //  PROVIDER management
    // ══════════════════════════════════════════════════════

    @GetMapping("/providers")
    public ResponseEntity<?> getAllProviders(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        List<Provider> all = providerRepo.findAll();

        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            all = all.stream().filter(p ->
                    (p.getFirstName() != null && p.getFirstName().toLowerCase().contains(q)) ||
                    (p.getEmail() != null && p.getEmail().toLowerCase().contains(q)) ||
                    (p.getSpecialization() != null && p.getSpecialization().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }
        if (status != null && !status.isBlank())
            all = all.stream().filter(p -> status.equalsIgnoreCase(p.getStatus()))
                    .collect(Collectors.toList());

        int total = all.size();
        int from  = Math.min(page * size, total);
        int to    = Math.min(from + size, total);

        return ResponseEntity.ok(Map.of(
                "content",       all.subList(from, to),
                "totalElements", total,
                "page", page, "size", size,
                "totalPages",    (int) Math.ceil((double) total / size)
        ));
    }

    @PutMapping("/providers/{id}/approve")
    public ResponseEntity<?> approveProvider(@PathVariable String id, Authentication auth) {
        try {
            Object result = adminService.approveProvider(id, (String) auth.getPrincipal());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/providers/{id}/suspend")
    public ResponseEntity<?> suspendProvider(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String reason = body != null ? body.getOrDefault("reason", "Suspended by admin") : "Suspended by admin";
            Provider p = adminService.suspendProvider(id, reason);
            return ResponseEntity.ok(Map.of("message", "Provider suspended", "provider", p));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/providers/{id}/activate")
    public ResponseEntity<?> activateProvider(@PathVariable String id) {
        providerRepo.findById(id).ifPresent(p -> { p.setStatus("ACTIVE"); providerRepo.save(p); });
        return ResponseEntity.ok(Map.of("message", "Provider activated"));
    }

    @DeleteMapping("/providers/{id}")
    public ResponseEntity<?> deleteProvider(@PathVariable String id) {
        if (!providerRepo.existsById(id)) return ResponseEntity.notFound().build();
        providerRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Provider deleted"));
    }

    // ══════════════════════════════════════════════════════
    //  AUDIT LOG
    // ══════════════════════════════════════════════════════

    @GetMapping("/audit")
    public ResponseEntity<?> getAuditLog(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(auditLogRepo.findAll(pageable));
    }

    // ══════════════════════════════════════════════════════
    //  PLATFORM NOTIFICATIONS (broadcast)
    // ══════════════════════════════════════════════════════

    @PostMapping("/notifications/broadcast")
    public ResponseEntity<?> broadcastNotification(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String title   = body.getOrDefault("title", "Platform Update");
        String message = body.getOrDefault("message", "");
        String type    = body.getOrDefault("type", "SYSTEM");

        List<User> users = userRepo.findAll();
        users.forEach(u -> notificationService.create(u.getId(), type, title, message, null));

        auditLogRepo.save(AuditLog.builder()
                .actorId((String) auth.getPrincipal())
                .actorRole("ADMIN")
                .action("BROADCAST_NOTIFICATION")
                .details(title + ": " + message)
                .build());

        return ResponseEntity.ok(Map.of(
                "message", "Notification broadcast to " + users.size() + " users",
                "count", users.size()
        ));
    }

    // ══════════════════════════════════════════════════════
    //  REVENUE / ANALYTICS
    // ══════════════════════════════════════════════════════

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics(
            @RequestParam(defaultValue = "30") int days) {
        try {
            return ResponseEntity.ok(adminService.getAnalytics(days));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("message", "Analytics unavailable", "error", e.getMessage()));
        }
    }

    // ══════════════════════════════════════════════════════
    //  COUPONS
    // ══════════════════════════════════════════════════════

    @GetMapping("/coupons")
    public ResponseEntity<?> getCoupons() {
        return ResponseEntity.ok(adminService.getAllCoupons());
    }

    @PostMapping("/coupons")
    public ResponseEntity<?> createCoupon(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCoupon(body));
    }

    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<?> deleteCoupon(@PathVariable String id) {
        adminService.deleteCoupon(id);
        return ResponseEntity.ok(Map.of("message", "Coupon deleted"));
    }

    // ══════════════════════════════════════════════════════
    //  SUPPORT TICKETS
    // ══════════════════════════════════════════════════════

    @GetMapping("/support")
    public ResponseEntity<?> getSupportTickets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            return ResponseEntity.ok(adminService.getSupportTickets(page, size));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("content", List.of(), "totalElements", 0));
        }
    }
}
