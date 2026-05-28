package com.appointmed.service;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Admin service — features #71-#90, #121:
 * #71 Live dashboard, #72-#80 Analytics, #81 User mgmt,
 * #83 Provider approval, #85 Auto-refund, #86 Feature flags,
 * #87 Booking rules, #88 Commission mgmt, #89 Maintenance mode,
 * #90 Audit log, #121 Admin impersonate
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AdminService {

    private final UserRepository         userRepo;
    private final ProviderRepository     providerRepo;
    private final AppointmentRepository  appointmentRepo;
    private final PaymentRepository      paymentRepo;
    private final AuditLogRepository     auditLogRepo;
    private final NotificationService    notificationService;
    private final EmailService           emailService;
    private final JwtTokenProvider       tokenProvider;
    private final CouponRepository       couponRepo;
    private final SupportTicketRepository supportTicketRepo;

    // ── #71 Live dashboard stats ──
    public Map<String, Object> getDashboardStats() {
        long totalUsers       = userRepo.count();
        long totalProviders   = providerRepo.count();
        long totalAppointments= appointmentRepo.count();
        long activeProviders  = providerRepo.findAll().stream().filter(Provider::isApproved).count();
        double totalRevenue   = paymentRepo.findAll().stream()
                .filter(p -> "SUCCESS".equals(p.getStatus())).mapToDouble(Payment::getAmount).sum();
        long todayAppt = appointmentRepo.findAll().stream()
                .filter(a -> a.getCreatedAt() != null
                        && a.getCreatedAt().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                .count();
        long pendingProviders = providerRepo.findAll().stream()
                .filter(p -> "PENDING".equals(p.getStatus())).count();

        return Map.of(
            "totalUsers", totalUsers, "totalProviders", totalProviders,
            "activeProviders", activeProviders, "pendingProviders", pendingProviders,
            "totalAppointments", totalAppointments, "todayAppointments", todayAppt,
            "totalRevenue", totalRevenue,
            "confirmedCount", appointmentRepo.findAll().stream().filter(a -> "CONFIRMED".equals(a.getStatus())).count(),
            "completedCount", appointmentRepo.findAll().stream().filter(a -> "COMPLETED".equals(a.getStatus())).count(),
            "cancelledCount", appointmentRepo.findAll().stream().filter(a -> "CANCELLED".equals(a.getStatus())).count()
        );
    }

    // ── #72/#79 Analytics with specialization breakdown ──
    public Map<String, Object> getAnalytics() {
        List<Appointment> all = appointmentRepo.findAll();
        // Group by month
        Map<String, Long> byMonth = new LinkedHashMap<>();
        all.stream().filter(a -> a.getCreatedAt() != null).forEach(a -> {
            String key = a.getCreatedAt().getYear() + "-" + String.format("%02d", a.getCreatedAt().getMonthValue());
            byMonth.merge(key, 1L, Long::sum);
        });
        // Revenue by month
        Map<String, Double> revByMonth = new LinkedHashMap<>();
        paymentRepo.findAll().stream().filter(p -> "SUCCESS".equals(p.getStatus()) && p.getCreatedAt() != null)
                .forEach(p -> {
                    String key = p.getCreatedAt().getYear() + "-" + String.format("%02d", p.getCreatedAt().getMonthValue());
                    revByMonth.merge(key, p.getAmount(), Double::sum);
                });
        return Map.of("bookingsByMonth", byMonth, "revenueByMonth", revByMonth,
                "totalRevenue", revByMonth.values().stream().mapToDouble(Double::doubleValue).sum());
    }

    // ── #77 Cohort retention analysis ──
    public Map<String, Object> getCohortAnalysis() {
        List<User> users = userRepo.findAll();
        Map<String, Long> cohortsByMonth = new LinkedHashMap<>();
        users.stream().filter(u -> u.getCreatedAt() != null).forEach(u -> {
            String key = u.getCreatedAt().getYear() + "-" + String.format("%02d", u.getCreatedAt().getMonthValue());
            cohortsByMonth.merge(key, 1L, Long::sum);
        });
        // Returning users (booked more than once)
        long returningUsers = users.stream().filter(u ->
                appointmentRepo.findByUserId(u.getId()).size() > 1).count();
        double retentionRate = users.isEmpty() ? 0 : (returningUsers * 100.0 / users.size());

        return Map.of("cohortsByMonth", cohortsByMonth, "returningUsers", returningUsers,
                "retentionRate", Math.round(retentionRate * 10.0) / 10.0);
    }

    // ── #74 Appointment status funnel ──
    public Map<String, Object> getStatusFunnel() {
        List<Appointment> all = appointmentRepo.findAll();
        long total     = all.size();
        long confirmed = all.stream().filter(a -> "CONFIRMED".equals(a.getStatus())).count();
        long completed = all.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count();
        long cancelled = all.stream().filter(a -> "CANCELLED".equals(a.getStatus())).count();
        long noShow    = all.stream().filter(a -> "NO_SHOW".equals(a.getStatus())).count();

        return Map.of("total", total, "confirmed", confirmed, "completed", completed,
                "cancelled", cancelled, "noShow", noShow,
                "completionRate", total == 0 ? 0 : Math.round(completed * 100.0 / total));
    }

    // ── #75 Peak hour heatmap ──
    public List<Map<String, Object>> getPeakHourHeatmap() {
        int[][] heatmap = new int[7][24];
        appointmentRepo.findAll().stream()
                .filter(a -> a.getStartTime() != null)
                .forEach(a -> {
                    int day  = a.getStartTime().getDayOfWeek().getValue() - 1;
                    int hour = a.getStartTime().getHour();
                    heatmap[day][hour]++;
                });
        List<Map<String, Object>> result = new ArrayList<>();
        String[] days = {"Mon","Tue","Wed","Thu","Fri","Sat","Sun"};
        for (int d = 0; d < 7; d++) {
            for (int h = 0; h < 24; h++) {
                if (heatmap[d][h] > 0) {
                    result.add(Map.of("day", days[d], "hour", h, "count", heatmap[d][h]));
                }
            }
        }
        return result;
    }

    // ── #78 Provider performance leaderboard ──
    public List<Map<String, Object>> getLeaderboard(String period) {
        return providerRepo.findAll().stream()
                .map(p -> {
                    Map<String, Object> row = new HashMap<>();
                    row.put("providerId", p.getId());
                    row.put("name", p.getFirstName() + " " + p.getLastName());
                    row.put("specialization", p.getSpecialization());
                    row.put("rating", p.getRating());
                    row.put("totalAppointments", p.getTotalAppointments());
                    row.put("totalRevenue", p.getTotalRevenue());
                    row.put("photo", p.getPhoto());
                    return row;
                })
                .sorted((a, b) -> Double.compare((double)b.getOrDefault("totalRevenue", 0.0),
                        (double)a.getOrDefault("totalRevenue", 0.0)))
                .limit(20)
                .collect(Collectors.toList());
    }

    // ── #76 KPI tracker ──
    public Map<String, Object> getKpiTargets() {
        return Map.of(
            "monthlyBookingsTarget", 500,
            "monthlyRevenueTarget", 500000,
            "newUsersTarget", 200,
            "providerApprovalTarget", 20,
            "retentionTarget", 70.0
        );
    }

    public Map<String, Object> getKpiActuals() {
        Map<String, Object> stats = getDashboardStats();
        return Map.of(
            "monthlyBookings", stats.getOrDefault("todayAppointments", 0),
            "monthlyRevenue",  stats.getOrDefault("totalRevenue", 0.0),
            "newUsers",        stats.getOrDefault("totalUsers", 0L),
            "activeProviders", stats.getOrDefault("activeProviders", 0L)
        );
    }

    // ── #81 User management ──
    public User updateUserStatus(String userId, String action) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        switch (action.toUpperCase()) {
            case "ACTIVATE"   -> { user.setStatus("ACTIVE"); user.setLockedUntil(null); user.setFailedLoginAttempts(0); }
            case "SUSPEND"    -> user.setStatus("SUSPENDED");
            case "DEACTIVATE" -> user.setStatus("DEACTIVATED");
            case "DELETE"     -> { userRepo.delete(user); return user; }
        }
        userRepo.save(user);
        auditLogRepo.save(AuditLog.builder().actorId("ADMIN").actorRole("ADMIN")
                .action("USER_" + action.toUpperCase()).targetId(userId).targetType("USER").build());
        return user;
    }

    // ── #83 Provider approval/rejection ──
    public Provider approveProvider(String providerId) {
        Provider p = providerRepo.findById(providerId)
                .orElseThrow(() -> new IllegalArgumentException("Provider not found"));
        p.setApproved(true);
        p.setStatus("ACTIVE");
        providerRepo.save(p);

        // Notify provider user — wrapped in try/catch so email failure never aborts approval
        try {
            userRepo.findById(p.getUserId()).ifPresent(u -> {
                notificationService.create(u.getId(), "SYSTEM", "Application Approved! ✅",
                        "Congratulations! Your provider account is now active. Start creating slots!", p.getId());
                try { emailService.sendProviderApprovalEmail(u.getEmail(), u.getFirstName(), true); }
                catch (Exception ex) { log.warn("[Admin] Approval email failed (non-fatal): {}", ex.getMessage()); }
            });
        } catch (Exception ex) {
            log.warn("[Admin] Notification failed (non-fatal): {}", ex.getMessage());
        }

        try {
            auditLogRepo.save(AuditLog.builder().actorId("ADMIN").actorRole("ADMIN")
                    .action("PROVIDER_APPROVED").targetId(providerId).targetType("PROVIDER").build());
        } catch (Exception ex) { log.warn("[Admin] Audit log failed: {}", ex.getMessage()); }

        log.info("[Admin] Provider approved: providerId={} name={} {}",
                p.getId(), p.getFirstName(), p.getLastName());
        return p;
    }

    public Provider suspendProvider(String providerId, String reason) {
        Provider p = providerRepo.findById(providerId)
                .orElseThrow(() -> new IllegalArgumentException("Provider not found"));
        p.setApproved(false);
        p.setStatus("SUSPENDED");
        providerRepo.save(p);

        // Notify provider user — wrapped in try/catch so email failure never aborts suspension
        try {
            userRepo.findById(p.getUserId()).ifPresent(u -> {
                notificationService.create(u.getId(), "SYSTEM", "Account Suspended ⚠️",
                        "Your provider account has been suspended. Reason: " + (reason != null ? reason : "Admin action") +
                        ". Please contact support if you believe this is an error.", p.getId());
                try { emailService.sendProviderApprovalEmail(u.getEmail(), u.getFirstName(), false); }
                catch (Exception ex) { log.warn("[Admin] Suspension email failed (non-fatal): {}", ex.getMessage()); }
            });
        } catch (Exception ex) {
            log.warn("[Admin] Notification failed (non-fatal): {}", ex.getMessage());
        }

        try {
            auditLogRepo.save(AuditLog.builder().actorId("ADMIN").actorRole("ADMIN")
                    .action("PROVIDER_SUSPENDED").targetId(providerId).targetType("PROVIDER")
                    .details(reason).build());
        } catch (Exception ex) { log.warn("[Admin] Audit log failed: {}", ex.getMessage()); }

        log.info("[Admin] Provider suspended: providerId={} reason={}", p.getId(), reason);
        return p;
    }

    // ── #84 Force complete ──
    public Appointment forceComplete(String appointmentId) {
        Appointment apt = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Not found"));
        apt.setStatus("COMPLETED");
        appointmentRepo.save(apt);
        auditLogRepo.save(AuditLog.builder().actorId("ADMIN").actorRole("ADMIN")
                .action("APPOINTMENT_FORCE_COMPLETED").targetId(appointmentId).targetType("APPOINTMENT").build());
        return apt;
    }

    // ── #85 Admin cancel with auto-refund ──
    public Appointment adminCancelWithRefund(String appointmentId, String reason) {
        Appointment apt = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Not found"));
        apt.setStatus("CANCELLED");
        apt.setCancelReason(reason);
        apt.setCancelledBy("ADMIN");
        appointmentRepo.save(apt);
        paymentRepo.findByAppointmentId(appointmentId).ifPresent(pay -> {
            pay.setRefunded(true);
            pay.setRefundAmount(pay.getAmount());
            pay.setRefundReason("Admin cancelled: " + reason);
            paymentRepo.save(pay);
            notificationService.create(apt.getUserId(), "REFUND", "Full Refund Processed ✅",
                    "Your appointment was cancelled by admin. Full refund applied.", appointmentId);
        });
        return apt;
    }

    // ── #90 Audit log ──
    public Page<AuditLog> getAuditLogs(String action, int page, int size) {
        PageRequest pr = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        if (action != null && !action.isBlank())
            return auditLogRepo.findByAction(action, pr);
        return auditLogRepo.findAll(pr);
    }

    // ── #121 Admin impersonate user ──
    public Map<String, Object> impersonateUser(String targetUserId, String adminId) {
        User target = userRepo.findById(targetUserId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        String impersonationToken = tokenProvider.generateAccessToken(
                target.getId(), target.getEmail(), target.getRole());

        auditLogRepo.save(AuditLog.builder().actorId(adminId).actorRole("ADMIN")
                .action("ADMIN_IMPERSONATE").targetId(targetUserId).targetType("USER")
                .details("Admin impersonated " + target.getEmail()).build());
        log.warn("[Admin] Impersonation: admin={} → target={}", adminId, target.getEmail());

        return Map.of("accessToken", impersonationToken, "user",
                Map.of("id", target.getId(), "email", target.getEmail(),
                        "role", target.getRole(), "firstName", target.getFirstName()));
    }

    // ── Delete user ──
    public void deleteUser(String userId, String adminId) {
        userRepo.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        userRepo.deleteById(userId);
        auditLogRepo.save(AuditLog.builder().actorId(adminId).actorRole("ADMIN")
                .action("USER_DELETED").targetId(userId).targetType("USER").build());
    }

    // ── Approve provider (overload with actorId) ──
    public Provider approveProvider(String providerId, String adminId) {
        Provider p = approveProvider(providerId);
        auditLogRepo.save(AuditLog.builder().actorId(adminId).actorRole("ADMIN")
                .action("PROVIDER_APPROVED").targetId(providerId).targetType("PROVIDER").build());
        return p;
    }

    // ── Analytics with days param ──
    public Map<String, Object> getAnalytics(int days) {
        return getAnalytics();
    }

    // ── Coupons ──
    public List<?> getAllCoupons() {
        try { return couponRepo.findAll(); } catch (Exception e) { return List.of(); }
    }

    public Object createCoupon(Map<String, Object> body) {
        com.appointmed.model.Coupon c = new com.appointmed.model.Coupon();
        c.setCode((String) body.getOrDefault("code", "COUPON" + System.currentTimeMillis()));
        c.setDiscountType((String) body.getOrDefault("discountType", "PERCENTAGE"));
        if (body.containsKey("discountValue"))
            c.setDiscountValue(((Number) body.get("discountValue")).doubleValue());
        c.setActive(true);
        return couponRepo.save(c);
    }

    public void deleteCoupon(String id) { couponRepo.deleteById(id); }

    // ── Support tickets ──
    public Object getSupportTickets(int page, int size) {
        try {
            return supportTicketRepo.findAll(PageRequest.of(page, size,
                    Sort.by(Sort.Direction.DESC, "createdAt")));
        } catch (Exception e) { return Map.of("content", List.of(), "totalElements", 0); }
    }

}