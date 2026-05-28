package com.appointmed.controller;

import com.appointmed.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * EmailTestController — allows testing email configuration from the UI.
 * Only accessible in non-production environments (controlled by app.email.test.enabled).
 *
 * Endpoints:
 *  POST /api/email/test-send     → send a test email to specified address
 *  GET  /api/email/config-status → check if SMTP credentials are configured
 */
@RestController
@RequestMapping("/api/email")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class EmailTestController {

    private final EmailService emailService;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    /** GET /api/email/config-status — returns current email config status */
    @GetMapping("/config-status")
    public ResponseEntity<?> configStatus() {
        boolean configured = isProperlyConfigured();
        return ResponseEntity.ok(Map.of(
            "configured", configured,
            "username",   configured ? mailUsername : "NOT_SET",
            "provider",   "gmail",
            "message",    configured
                ? "✅ SMTP configured. Emails will be delivered."
                : "⚠️ SMTP not configured. Set spring.mail.username and spring.mail.password in application.properties.",
            "setupGuide", Map.of(
                "step1", "Enable 2-Step Verification at https://myaccount.google.com/security",
                "step2", "Generate App Password at https://myaccount.google.com/apppasswords",
                "step3", "Set spring.mail.username=your@gmail.com in application.properties",
                "step4", "Set spring.mail.password=your16charapppassword in application.properties"
            )
        ));
    }

    /** POST /api/email/test-send — send a test email */
    @PostMapping("/test-send")
    public ResponseEntity<?> testSend(@RequestBody Map<String, String> body) {
        String to = body.get("to");
        if (to == null || to.isBlank() || !to.contains("@")) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false, "message", "Valid 'to' email address is required"
            ));
        }

        try {
            String testHtml = """
                <div style="font-family:'Segoe UI',sans-serif;max-width:560px;margin:0 auto;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.1)">
                  <div style="background:linear-gradient(135deg,#040810,#0a1628);padding:40px;text-align:center">
                    <div style="font-size:48px;margin-bottom:12px">&#9889;</div>
                    <h1 style="color:#00d4ff;margin:0;font-size:22px;font-family:monospace;letter-spacing:2px">APPOINTMED</h1>
                    <p style="color:rgba(0,212,255,0.6);font-size:12px;margin:6px 0 0;letter-spacing:3px">EMAIL SYSTEM ONLINE</p>
                  </div>
                  <div style="background:#fff;padding:36px">
                    <div style="background:#f0fdf4;border:1px solid #a7f3d0;border-radius:12px;padding:20px;text-align:center;margin-bottom:24px">
                      <div style="font-size:32px;margin-bottom:8px">&#10003;</div>
                      <h2 style="color:#065f46;margin:0 0 6px;font-size:18px">Email Configuration Working!</h2>
                      <p style="color:#6b7280;margin:0;font-size:14px">Your SMTP settings are correctly configured.</p>
                    </div>
                    <table style="width:100%%;border-collapse:collapse;font-size:13px;margin-bottom:20px">
                      <tr style="background:#f9fafb"><td style="padding:10px 14px;color:#6b7280;font-weight:600">To</td><td style="padding:10px 14px">%s</td></tr>
                      <tr><td style="padding:10px 14px;color:#6b7280;font-weight:600">Provider</td><td style="padding:10px 14px">Gmail SMTP (port 587 TLS)</td></tr>
                      <tr style="background:#f9fafb"><td style="padding:10px 14px;color:#6b7280;font-weight:600">Status</td><td style="padding:10px 14px;color:#10b981;font-weight:700">DELIVERED</td></tr>
                    </table>
                    <p style="color:#9ca3af;font-size:12px;text-align:center">OTP verification, booking confirmations, reminders — all systems go!</p>
                  </div>
                </div>""".formatted(to);
            emailService.sendHtml(to, "AppointMed Email Test - SMTP Working!", testHtml);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Test email sent to " + to + ". Check your inbox!"
            ));
        } catch (Exception e) {
            log.error("[EmailTest] Send failed: {}", e.getMessage());
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Failed to send: " + e.getMessage(),
                "fix", "Check application.properties — ensure spring.mail.username and spring.mail.password are set correctly."
            ));
        }
    }

    /** POST /api/email/test-otp — trigger a test OTP email */
    @PostMapping("/test-otp")
    public ResponseEntity<?> testOtp(@RequestBody Map<String, String> body) {
        String to = body.get("to");
        String name = body.getOrDefault("name", "Test User");
        if (to == null || to.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Email required"));
        }
        try {
            String testOtp = String.format("%06d", (int)(Math.random() * 900000) + 100000);
            emailService.sendOtpEmail(to, name, testOtp);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "OTP email triggered for " + to,
                "note",    "If SMTP is not configured, OTP is printed to server console."
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    private boolean isProperlyConfigured() {
        if (mailUsername == null || mailUsername.isBlank()) return false;
        if (mailPassword == null || mailPassword.isBlank()) return false;
        if (mailUsername.equalsIgnoreCase("YOUR_GMAIL@gmail.com")) return false;
        if (mailUsername.contains("YOUR_GMAIL")) return false;
        if (mailPassword.equalsIgnoreCase("YOUR_16_CHAR_APP_PASSWORD")) return false;
        if (mailPassword.contains("YOUR_")) return false;
        return true;
    }
}
