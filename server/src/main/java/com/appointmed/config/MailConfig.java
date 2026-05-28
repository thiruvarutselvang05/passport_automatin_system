package com.appointmed.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

import java.util.Properties;

/**
 * MailConfig — Bulletproof JavaMailSender bean.
 *
 * • If real credentials configured  → Gmail SMTP with TLS on port 587
 * • If placeholder / blank values   → Dummy sender (no SMTP crash at startup)
 *   OTP codes fall back to server console for dev use.
 *
 * EMAIL FIX NOTES:
 *   The most common cause of email not working is using your regular Gmail
 *   password instead of an App Password.
 *
 *   FIX IN 2 STEPS:
 *   1. https://myaccount.google.com/apppasswords
 *      → Select "Mail" + "Other" → type "AppointMed" → Generate
 *      → Copy 16-char code (NO spaces)
 *   2. server/src/main/resources/application.properties:
 *      spring.mail.username=your.actual@gmail.com
 *      spring.mail.password=abcdefghijklmnop    ← 16 chars, no spaces
 */
@Configuration
@Slf4j
public class MailConfig {

    @Value("${spring.mail.host:smtp.gmail.com}")
    private String host;

    @Value("${spring.mail.port:587}")
    private int port;

    @Value("${spring.mail.username:}")
    private String username;

    @Value("${spring.mail.password:}")
    private String password;

    @Bean
    @Primary
    public JavaMailSender javaMailSender() {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();

        if (isConfigured()) {
            // ── Real SMTP ──────────────────────────────────────────────
            sender.setHost(host);
            sender.setPort(port);
            sender.setUsername(username);
            sender.setPassword(password);
            sender.setDefaultEncoding("UTF-8");

            Properties props = sender.getJavaMailProperties();
            props.put("mail.transport.protocol",    "smtp");
            props.put("mail.smtp.auth",             "true");
            props.put("mail.smtp.starttls.enable",  "true");
            props.put("mail.smtp.starttls.required","true");
            props.put("mail.smtp.ssl.trust",        "smtp.gmail.com");
            props.put("mail.smtp.connectiontimeout","6000");
            props.put("mail.smtp.timeout",          "6000");
            props.put("mail.smtp.writetimeout",     "6000");
            // Suppress verbose debug in production
            props.put("mail.debug", "false");

            log.info("\n" +
                "╔══════════════════════════════════════════════════════════╗\n" +
                "║  ✅  EMAIL SMTP CONFIGURED                               ║\n" +
                "╠══════════════════════════════════════════════════════════╣\n" +
                "║  Provider : Gmail ({})\n" +
                "║  Port     : {} (STARTTLS)\n" +
                "║  Status   : Ready to deliver OTPs and notifications      ║\n" +
                "╚══════════════════════════════════════════════════════════╝",
                username, port);

        } else {
            // ── Dummy sender — won't crash startup ──────────────────────
            // EmailService.send() detects placeholder config and logs to console
            sender.setHost("localhost");
            sender.setPort(25);
            sender.setDefaultEncoding("UTF-8");

            log.warn("\n" +
                "╔══════════════════════════════════════════════════════════╗\n" +
                "║  ⚠️   EMAIL NOT CONFIGURED — Console fallback active     ║\n" +
                "╠══════════════════════════════════════════════════════════╣\n" +
                "║  OTPs and emails will print to this console.             ║\n" +
                "║                                                           ║\n" +
                "║  TO ENABLE REAL EMAIL DELIVERY:                          ║\n" +
                "║  Step 1 → Enable 2FA: https://myaccount.google.com       ║\n" +
                "║  Step 2 → App Password: https://myaccount.google.com/    ║\n" +
                "║           apppasswords  (select Mail → Other)            ║\n" +
                "║  Step 3 → Edit application.properties:                   ║\n" +
                "║    spring.mail.username = your@gmail.com                 ║\n" +
                "║    spring.mail.password = abcdefghijklmnop               ║\n" +
                "║                          (16 chars, no spaces!)          ║\n" +
                "║  Step 4 → Restart server                                 ║\n" +
                "╚══════════════════════════════════════════════════════════╝");
        }

        return sender;
    }

    /** Returns true only when real, non-placeholder credentials are present. */
    private boolean isConfigured() {
        if (username == null || username.isBlank()) return false;
        if (password == null || password.isBlank()) return false;
        // Reject all placeholder patterns
        String u = username.toLowerCase();
        String p = password.toLowerCase();
        if (u.contains("your_gmail") || u.contains("placeholder") || u.contains("example.com")) return false;
        if (p.contains("your_") || p.equals("your_16_char_app_password")) return false;
        // Must look like a real email and have ≥ 8-char password
        return u.contains("@") && password.length() >= 8;
    }
}
