package com.appointmed.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * EmailService — all transactional emails for features #61-#70, #201-#210.
 * Uses JavaMailSender (Spring Mail / Gmail SMTP).
 * If credentials are placeholder values, emails are logged to console instead.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    // ─────────────────────────────────────────────────────────
    //  Feature #61 — Booking confirmation email
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendBookingConfirmationEmail(String to, String name, String bookingRef,
                                             String providerName, String dateTime,
                                             double amount, String method) {
        send(to, "Appointment Confirmed — " + bookingRef, """
            <div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#10b981;padding:28px;text-align:center">
                <div style="font-size:48px">✅</div>
                <h1 style="color:#fff;margin:8px 0 0;font-size:22px">Appointment Confirmed!</h1>
              </div>
              <div style="padding:32px;border:1px solid #a7f3d0">
                <p>Hi <strong>%s</strong>, your appointment is confirmed.</p>
                <table style="width:100%%;border-collapse:collapse;font-size:14px;margin:16px 0">
                  <tr style="background:#f0fdf4"><td style="padding:10px 14px;color:#64748b;font-weight:600">Booking Ref</td><td style="padding:10px 14px;font-weight:700">%s</td></tr>
                  <tr><td style="padding:10px 14px;color:#64748b;font-weight:600">Provider</td><td style="padding:10px 14px">%s</td></tr>
                  <tr style="background:#f0fdf4"><td style="padding:10px 14px;color:#64748b;font-weight:600">Date &amp; Time</td><td style="padding:10px 14px">%s</td></tr>
                  <tr><td style="padding:10px 14px;color:#64748b;font-weight:600">Amount Paid</td><td style="padding:10px 14px;color:#10b981;font-weight:700">₹%.2f via %s</td></tr>
                </table>
                <div style="text-align:center;margin-top:24px">
                  <a href="http://localhost:3000/dashboard/appointments" style="background:#10b981;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block">View Appointment →</a>
                </div>
              </div>
            </div>""".formatted(name, bookingRef, providerName, dateTime, amount, method));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #66 — Payment receipt
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendPaymentReceiptEmail(String to, String name, String invoiceNo,
                                        double amount, String method) {
        send(to, "Payment Receipt — " + invoiceNo, """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#6366f1;padding:24px;text-align:center">
                <h2 style="color:#fff;margin:0">💳 Payment Confirmed!</h2>
              </div>
              <div style="padding:32px;border:1px solid #e2e8f0">
                <p>Hi <strong>%s</strong>,</p>
                <table style="width:100%%;border-collapse:collapse;font-size:14px">
                  <tr style="background:#f8fafc"><td style="padding:10px;color:#64748b;font-weight:600">Invoice</td><td style="padding:10px;font-weight:700">%s</td></tr>
                  <tr><td style="padding:10px;color:#64748b;font-weight:600">Amount</td><td style="padding:10px;color:#6366f1;font-weight:700;font-size:18px">₹%.2f</td></tr>
                  <tr style="background:#f8fafc"><td style="padding:10px;color:#64748b;font-weight:600">Method</td><td style="padding:10px;text-transform:uppercase">%s</td></tr>
                </table>
              </div>
            </div>""".formatted(name, invoiceNo, amount, method));
    }

    // ─────────────────────────────────────────────────────────
    //  Features #205-#207 — Appointment reminders (7day/24hr/1hr)
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendAppointmentReminder(String to, String name, String providerName,
                                        String dateTime, String address, String type) {
        String subject = switch (type) {
            case "7day" -> "📅 Appointment in 7 days — AppointMed";
            case "24hr" -> "⏰ Appointment tomorrow — AppointMed";
            case "1hr"  -> "🔔 Appointment in 1 hour — AppointMed";
            default     -> "Appointment Reminder — AppointMed";
        };
        send(to, subject, """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#6366f1;padding:24px 32px">
                <h2 style="color:#fff;margin:0">📅 Appointment Reminder</h2>
              </div>
              <div style="padding:32px;border:1px solid #e2e8f0">
                <p>Hi <strong>%s</strong>, reminder for your upcoming appointment:</p>
                <div style="background:#f8fafc;border-radius:8px;padding:18px;margin:16px 0">
                  <p style="margin:0 0 8px"><span style="color:#64748b">👨‍⚕️ Provider:</span> <strong>%s</strong></p>
                  <p style="margin:0 0 8px"><span style="color:#64748b">🕐 When:</span> <strong>%s</strong></p>
                  <p style="margin:0"><span style="color:#64748b">📍 Where:</span> <strong>%s</strong></p>
                </div>
                <a href="http://localhost:3000/dashboard/appointments" style="background:#6366f1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">View Appointment →</a>
              </div>
            </div>""".formatted(name, providerName, dateTime, address));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #201 — Welcome email
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendWelcomeEmail(String to, String name) {
        send(to, "Welcome to AppointMed! 🏥", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:36px;text-align:center">
                <div style="font-size:48px">🏥</div>
                <h1 style="color:#fff;margin:10px 0 0;font-size:24px">Welcome to AppointMed!</h1>
              </div>
              <div style="padding:32px;border:1px solid #e2e8f0">
                <h2>Hi %s! 👋</h2>
                <p style="color:#64748b;line-height:1.6">Your account is ready. Book appointments with top specialists today!</p>
                <div style="text-align:center;margin:24px 0">
                  <a href="http://localhost:3000/dashboard" style="background:#6366f1;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block">Go to Dashboard →</a>
                </div>
              </div>
            </div>""".formatted(name));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #202 — Login alert with device/location info
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendLoginAlert(String to, String name, String device, String browser, String location) {
        send(to, "New Login Detected — AppointMed", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#f59e0b;padding:24px"><h2 style="color:#fff;margin:0">🔑 New Login Detected</h2></div>
              <div style="padding:32px;border:1px solid #e2e8f0">
                <p>Hi <strong>%s</strong>, a new login was detected on your account.</p>
                <table style="width:100%%;border-collapse:collapse;font-size:14px;margin:16px 0">
                  <tr style="background:#fef9ee"><td style="padding:10px;color:#64748b;font-weight:600;width:100px">Device</td><td style="padding:10px"><strong>%s</strong></td></tr>
                  <tr><td style="padding:10px;color:#64748b;font-weight:600">Browser</td><td style="padding:10px"><strong>%s</strong></td></tr>
                  <tr style="background:#fef9ee"><td style="padding:10px;color:#64748b;font-weight:600">Location</td><td style="padding:10px"><strong>%s</strong></td></tr>
                </table>
                <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:12px 16px">
                  <p style="color:#dc2626;margin:0;font-size:13px">⚠️ If this wasn't you, <a href="http://localhost:3000/forgot-password" style="color:#dc2626;font-weight:600">reset your password immediately</a>.</p>
                </div>
              </div>
            </div>""".formatted(name, device, browser, location));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #203 — Suspicious login warning
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendSuspiciousLoginWarning(String to, String name, String ip, String location) {
        send(to, "⚠️ Suspicious Login Attempt — AppointMed", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#ef4444;padding:24px"><h2 style="color:#fff;margin:0">🚨 Suspicious Login Detected</h2></div>
              <div style="padding:32px;border:1px solid #fecaca">
                <p>Hi <strong>%s</strong>, a login attempt from an <strong>unrecognized device</strong> was blocked.</p>
                <p style="color:#64748b">IP Address: <strong>%s</strong> | Location: <strong>%s</strong></p>
                <p style="color:#ef4444;font-weight:600">If this was you, please verify your account. If not, change your password immediately.</p>
                <a href="http://localhost:3000/forgot-password" style="background:#ef4444;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:12px">Secure My Account →</a>
              </div>
            </div>""".formatted(name, ip, location));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #204 — Account locked email
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendAccountLockedEmail(String to, String name) {
        send(to, "Account Locked — AppointMed", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#ef4444;padding:24px"><h2 style="color:#fff;margin:0">🔒 Account Locked</h2></div>
              <div style="padding:32px;border:1px solid #fecaca">
                <p>Hi <strong>%s</strong>, your account was locked after 5 failed login attempts.</p>
                <p style="color:#64748b">Please reset your password or wait 30 minutes to try again.</p>
                <a href="http://localhost:3000/forgot-password" style="background:#ef4444;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:12px">Reset Password →</a>
              </div>
            </div>""".formatted(name));
    }

    // ─────────────────────────────────────────────────────────
    //  OTP email (feature #9 / #11)
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendOtpEmail(String to, String name, String otp) {
        send(to, "Your AppointMed Verification Code — " + otp, """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
              <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:40px;text-align:center">
                <div style="font-size:48px;margin-bottom:8px">🏥</div>
                <h1 style="color:#fff;margin:0;font-size:24px">AppointMed</h1>
              </div>
              <div style="padding:40px">
                <p style="font-size:16px;color:#1e293b;margin:0 0 8px;font-weight:500">Hi %s,</p>
                <p style="font-size:14px;color:#64748b;margin:0 0 28px">Your verification code expires in <strong>10 minutes</strong>.</p>
                <div style="background:#f1f5f9;border-radius:12px;padding:28px;text-align:center;border:2px dashed #c7d2fe;margin-bottom:24px">
                  <p style="margin:0 0 8px;font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:2px">Verification Code</p>
                  <div style="font-size:48px;font-weight:800;letter-spacing:14px;color:#6366f1;font-family:monospace">%s</div>
                </div>
                <p style="font-size:12px;color:#94a3b8;text-align:center">🔒 Never share this code. If you didn't request it, ignore this email.</p>
              </div>
            </div>""".formatted(name != null && !name.isBlank() ? name : "there", otp));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #208 — Missed appointment follow-up
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendMissedAppointmentEmail(String to, String name, String providerName) {
        send(to, "You missed your appointment — AppointMed", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;padding:32px">
              <h2>Hi %s,</h2>
              <p>You missed your appointment with <strong>%s</strong>.</p>
              <p style="color:#64748b">Don't let it affect your health. Rebook anytime!</p>
              <a href="http://localhost:3000/dashboard/find" style="background:#6366f1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:12px">Rebook Now →</a>
            </div>""".formatted(name, providerName));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #209 — Weekly schedule digest
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendWeeklySchedule(String to, String name, String scheduleHtml) {
        send(to, "📅 Your Week Ahead — AppointMed", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;padding:32px">
              <h2>Hi %s, here's your week ahead! 📅</h2>%s
              <a href="http://localhost:3000/dashboard/appointments" style="background:#6366f1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:16px">View All Appointments →</a>
            </div>""".formatted(name, scheduleHtml));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #210 — Monthly digest
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendMonthlyDigest(String to, String name, int total, int completed) {
        send(to, "Your Monthly AppointMed Summary 📊", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#6366f1;padding:24px;text-align:center"><h2 style="color:#fff;margin:0">📊 Monthly Health Report</h2></div>
              <div style="padding:32px">
                <h2>Hi %s! Here's last month in review.</h2>
                <div style="display:flex;gap:16px;margin:20px 0">
                  <div style="flex:1;background:#f1f5f9;border-radius:10px;padding:16px;text-align:center">
                    <div style="font-size:32px;font-weight:800;color:#6366f1">%d</div>
                    <div style="color:#64748b;font-size:13px">Total Appointments</div>
                  </div>
                  <div style="flex:1;background:#f0fdf4;border-radius:10px;padding:16px;text-align:center">
                    <div style="font-size:32px;font-weight:800;color:#10b981">%d</div>
                    <div style="color:#64748b;font-size:13px">Completed</div>
                  </div>
                </div>
                <a href="http://localhost:3000/dashboard/analytics" style="background:#6366f1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">View Full Analytics →</a>
              </div>
            </div>""".formatted(name, total, completed));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #67 — Waitlist availability alert
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendWaitlistAlertEmail(String to, String name, String providerName, String slotTime) {
        send(to, "🔔 Slot Available — " + providerName, """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:#f59e0b;padding:24px"><h2 style="color:#fff;margin:0">🔔 A Slot Opened Up!</h2></div>
              <div style="padding:32px">
                <p>Hi <strong>%s</strong>,</p>
                <p>A slot with <strong>%s</strong> is now available on <strong>%s</strong>.</p>
                <p style="color:#64748b">Book it now before it fills up!</p>
                <a href="http://localhost:3000/dashboard/find" style="background:#f59e0b;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:12px">Book Now →</a>
              </div>
            </div>""".formatted(name, providerName, slotTime));
    }

    // ─────────────────────────────────────────────────────────
    //  Feature #68 — Provider approval/rejection
    // ─────────────────────────────────────────────────────────
    @Async
    public void sendProviderApprovalEmail(String to, String name, boolean approved) {
        String color = approved ? "#10b981" : "#ef4444";
        String title = approved ? "✅ Application Approved!" : "❌ Application Rejected";
        String msg   = approved
            ? "Congratulations! You can now create slots and accept patient bookings."
            : "Your provider application was not approved at this time. Please contact support.";
        send(to, title + " — AppointMed", """
            <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:12px;overflow:hidden">
              <div style="background:%s;padding:24px"><h2 style="color:#fff;margin:0">%s</h2></div>
              <div style="padding:32px"><p>Hi <strong>%s</strong>,</p><p>%s</p>
                <a href="http://localhost:3000/provider" style="background:%s;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:12px">Go to Dashboard →</a>
              </div>
            </div>""".formatted(color, title, name, msg, color));
    }

    // ─────────────────────────────────────────────────────────
    //  Generic HTML send — used by other services
    // ─────────────────────────────────────────────────────────
    // ─────────────────────────────────────────────────────────
    //  Generic HTML send — used by other services
    // ─────────────────────────────────────────────────────────
    public void sendHtml(String to, String subject, String html) {
        send(to, subject, html);
    }

    // ─────────────────────────────────────────────────────────
    //  Core send — all methods route here
    //  Always attempts real SMTP. Falls back to console only on
    //  actual SMTP failure (e.g. wrong credentials, network).
    // ─────────────────────────────────────────────────────────
    public void send(String to, String subject, String html) {
        // Guard: never send to null / blank addresses
        if (to == null || to.isBlank()) {
            log.warn("[Email] Skipped — recipient address is empty. Subject: {}", subject);
            return;
        }

        // Warn if credentials look like placeholders, but STILL attempt SMTP
        // (user may have a real server-level env override we don't know about)
        if (isPlaceholder()) {
            log.warn("[Email] ⚠️ Credentials appear unconfigured ({}). " +
                    "Set spring.mail.username and spring.mail.password in application.properties. " +
                    "Attempting SMTP anyway...", fromAddress);
        }

        // ALWAYS attempt real SMTP delivery — never silently skip
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom("AppointMed <" + fromAddress + ">");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(msg);
            log.info("[Email] ✅ Sent → {} | {}", to, subject);

        } catch (Exception e) {
            // Determine root cause for helpful logging
            String cause = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            boolean isAuthFail = cause.toLowerCase().contains("authentication")
                    || cause.toLowerCase().contains("535")
                    || cause.toLowerCase().contains("username and password");

            if (isAuthFail) {
                log.error("\n" +
                    "╔═══════════════════════════════════════════════════════════╗\n" +
                    "║  ❌  GMAIL AUTHENTICATION FAILED                          ║\n" +
                    "╠═══════════════════════════════════════════════════════════╣\n" +
                    "║  You MUST use a Gmail App Password (16 chars, no spaces)  ║\n" +
                    "║  NOT your regular Gmail login password!                   ║\n" +
                    "║  Generate one: https://myaccount.google.com/apppasswords  ║\n" +
                    "╚═══════════════════════════════════════════════════════════╝");
            } else {
                log.error("[Email] ❌ Send failed → {} | {} | {}", to, subject, cause);
            }
            printOtpHint(html); // Always fall back to console for OTPs
        }
    }

    private boolean isPlaceholder() {
        return fromAddress == null || fromAddress.isBlank()
                || fromAddress.equalsIgnoreCase("YOUR_GMAIL@gmail.com")
                || fromAddress.contains("YOUR_GMAIL")
                || fromAddress.contains("example.com")
                || fromAddress.contains("placeholder");
    }

    /** Prints OTP to console ONLY as a last-resort dev fallback (misconfigured / SMTP error). */
    private void printOtpHint(String html) {
        java.util.regex.Matcher m =
            java.util.regex.Pattern.compile("(?<=>)(\\d{6})(?=<)").matcher(html);
        if (m.find()) {
            log.info("\n" +
                "╔══════════════════════════════════════════╗\n" +
                "║  🔐 OTP (DEV FALLBACK — configure SMTP)  ║\n" +
                "║  Code: {}                             ║\n" +
                "╚══════════════════════════════════════════╝",
                m.group(1));
        }
    }
}
