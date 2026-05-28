package com.appointmed.scheduler;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Scheduled jobs:
 * #64 24hr reminder, #205 7-day reminder, #207 1hr reminder,
 * #208 missed follow-up, #209 weekly digest, #210 monthly digest,
 * #44 auto-expire slots, #143 weekly payout, #38 waitlist cleanup
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class AppointmentScheduler {

    private final AppointmentRepository appointmentRepo;
    private final ProviderRepository    providerRepo;
    private final UserRepository        userRepo;
    private final SlotService           slotService;
    private final EmailService          emailService;
    private final NotificationService   notificationService;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd MMM yyyy hh:mm a");

    // ─────────────────────────────────────────────────────────
    //  #205 — 7-day appointment reminder (runs every day at 8 AM)
    // ─────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 8 * * *")
    public void send7DayReminders() {
        LocalDateTime from = LocalDateTime.now().plusDays(7).withHour(0);
        LocalDateTime to   = from.withHour(23).withMinute(59);
        List<Appointment> appts = appointmentRepo.findByStatusAndStartTimeBetween("CONFIRMED", from, to);
        appts.forEach(a -> sendReminder(a, "7day"));
        log.info("[Scheduler] 7-day reminders sent: {}", appts.size());
    }

    // ─────────────────────────────────────────────────────────
    //  #64/#206 — 24hr reminder (runs every day at 9 AM)
    // ─────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 9 * * *")
    public void send24HourReminders() {
        LocalDateTime from = LocalDateTime.now().plusHours(23);
        LocalDateTime to   = LocalDateTime.now().plusHours(25);
        List<Appointment> appts = appointmentRepo.findByStatusAndStartTimeBetween("CONFIRMED", from, to);
        appts.forEach(a -> sendReminder(a, "24hr"));
        log.info("[Scheduler] 24hr reminders sent: {}", appts.size());
    }

    // ─────────────────────────────────────────────────────────
    //  #207 — 1-hour reminder (runs every hour)
    // ─────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 * * * *")
    public void send1HourReminders() {
        LocalDateTime from = LocalDateTime.now().plusMinutes(55);
        LocalDateTime to   = LocalDateTime.now().plusMinutes(65);
        List<Appointment> appts = appointmentRepo.findByStatusAndStartTimeBetween("CONFIRMED", from, to);
        appts.forEach(a -> sendReminder(a, "1hr"));
        log.info("[Scheduler] 1hr reminders sent: {}", appts.size());
    }

    // ─────────────────────────────────────────────────────────
    //  #208 — Mark no-shows and send follow-up (runs every hour)
    // ─────────────────────────────────────────────────────────
    @Scheduled(cron = "0 30 * * * *")
    public void handleNoShows() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(30);
        List<Appointment> missed = appointmentRepo
                .findByStatusAndStartTimeBefore("CONFIRMED", cutoff);
        missed.forEach(a -> {
            a.setStatus("NO_SHOW");
            a.setNoShowPenalty(200.0);
            appointmentRepo.save(a);
            notificationService.create(a.getUserId(), "NO_SHOW", "No-show Penalty Applied ⚠️",
                    "A ₹200 penalty has been applied for missing your appointment.", a.getId());
            userRepo.findById(a.getUserId()).ifPresent(u ->
                emailService.sendMissedAppointmentEmail(u.getEmail(), u.getFirstName(),
                        providerRepo.findById(a.getProviderId())
                                .map(p -> p.getFirstName() + " " + p.getLastName())
                                .orElse("your provider")));
        });
        if (!missed.isEmpty()) log.info("[Scheduler] No-shows marked: {}", missed.size());
    }

    // ─────────────────────────────────────────────────────────
    //  #209 — Weekly schedule digest (runs every Sunday at 8 PM)
    // ─────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 20 * * SUN")
    public void sendWeeklyDigests() {
        LocalDateTime weekStart = LocalDateTime.now();
        LocalDateTime weekEnd   = weekStart.plusDays(7);
        List<User> users = userRepo.findAll();
        users.forEach(u -> {
            List<Appointment> upcoming = appointmentRepo
                    .findByUserIdAndStatus(u.getId(), "CONFIRMED")
                    .stream().filter(a -> a.getStartTime() != null
                            && a.getStartTime().isAfter(weekStart)
                            && a.getStartTime().isBefore(weekEnd))
                    .collect(Collectors.toList());
            if (!upcoming.isEmpty()) {
                StringBuilder sb = new StringBuilder("<ul>");
                upcoming.forEach(a -> {
                    String pName = providerRepo.findById(a.getProviderId())
                            .map(p -> "Dr. " + p.getFirstName()).orElse("Provider");
                    sb.append("<li><strong>").append(pName).append("</strong> — ")
                            .append(a.getStartTime().format(FMT)).append("</li>");
                });
                sb.append("</ul>");
                emailService.sendWeeklySchedule(u.getEmail(), u.getFirstName(), sb.toString());
            }
        });
        log.info("[Scheduler] Weekly digests sent to {} users", users.size());
    }

    // ─────────────────────────────────────────────────────────
    //  #210 — Monthly digest (1st of every month at 9 AM)
    // ─────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 9 1 * *")
    public void sendMonthlyDigests() {
        LocalDateTime monthStart = LocalDateTime.now().minusMonths(1).withDayOfMonth(1).withHour(0);
        LocalDateTime monthEnd   = LocalDateTime.now().withDayOfMonth(1).withHour(0);
        userRepo.findAll().forEach(u -> {
            List<Appointment> monthly = appointmentRepo.findByUserIdOrderByCreatedAtDesc(u.getId())
                    .stream().filter(a -> a.getCreatedAt() != null
                            && a.getCreatedAt().isAfter(monthStart)
                            && a.getCreatedAt().isBefore(monthEnd))
                    .collect(Collectors.toList());
            if (!monthly.isEmpty()) {
                long completed = monthly.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count();
                emailService.sendMonthlyDigest(u.getEmail(), u.getFirstName(),
                        monthly.size(), (int) completed);
            }
        });
        log.info("[Scheduler] Monthly digests sent");
    }

    // ─────────────────────────────────────────────────────────
    //  #44 — Auto-expire past slots (every 30 minutes)
    // ─────────────────────────────────────────────────────────
    @Scheduled(fixedRate = 1800000)
    public void expireOldSlots() {
        int count = slotService.expirePastSlots();
        if (count > 0) log.info("[Scheduler] Expired {} past slots", count);
    }

    // ─────────────────────────────────────────────────────────
    //  #143 — Weekly payout scheduler (every Monday at 6 AM)
    // ─────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 6 * * MON")
    public void processWeeklyPayouts() {
        List<Provider> providers = providerRepo.findAll();
        providers.forEach(p -> {
            double balance = p.getWalletBalance();
            if (balance > 0) {
                log.info("[Payout] Scheduling ₹{} for provider {}", balance, p.getId());
                // In production: call Stripe Transfer or bank API
                // Reset balance after payout
                p.setWalletBalance(0);
                providerRepo.save(p);
                userRepo.findById(p.getUserId()).ifPresent(u ->
                    notificationService.create(u.getId(), "PAYOUT", "Weekly Payout Processed 💰",
                            String.format("₹%.2f has been transferred to your bank account.", balance),
                            p.getId()));
            }
        });
        log.info("[Scheduler] Weekly payouts processed for {} providers", providers.size());
    }

    // ─────────────────────────────────────────────────────────
    //  Helper
    // ─────────────────────────────────────────────────────────
    private void sendReminder(Appointment a, String type) {
        userRepo.findById(a.getUserId()).ifPresent(user -> {
            providerRepo.findById(a.getProviderId()).ifPresent(provider -> {
                emailService.sendAppointmentReminder(
                        user.getEmail(), user.getFirstName(),
                        provider.getFirstName() + " " + provider.getLastName(),
                        a.getStartTime().format(FMT),
                        provider.getAddress() != null ? provider.getAddress() : "Clinic",
                        type);
                notificationService.create(a.getUserId(), "REMINDER",
                        switch (type) {
                            case "7day" -> "📅 Appointment in 7 days";
                            case "24hr" -> "⏰ Appointment tomorrow";
                            case "1hr"  -> "🔔 Appointment in 1 hour";
                            default -> "📅 Appointment Reminder";
                        },
                        "With " + provider.getFirstName() + " on " + a.getStartTime().format(FMT),
                        a.getId());
            });
        });
    }
}
