package com.appointmed.service;

import com.appointmed.dto.request.*;
import com.appointmed.dto.response.*;
import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * AuthService â handles registration, login, JWT issuance, OTP verification,
 * password management.
 *
 * OTP flow:
 *  1. User registers â OTP generated, stored in-memory with 10-min TTL, emailed
 *  2. User calls POST /api/auth/verify-otp â OTP checked, email marked verified,
 *     fresh JWT tokens returned
 *  3. If OTP not received â POST /api/auth/resend-otp â new OTP generated + sent
 *
 * JWT flow:
 *  â¢ Access token  â 15 min, carries userId + email + role, signed HS512
 *  â¢ Refresh token â 7 days, used to get new access token without re-login
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository     userRepo;
    private final ProviderRepository providerRepo;
    private final JwtTokenProvider   tokenProvider;
    private final PasswordEncoder    encoder;
    private final EmailService       emailService;
    private final AuditLogRepository auditLogRepo;

    // ââ OTP store: email â OtpEntry (code + expiry) ââ
    // ConcurrentHashMap is thread-safe; replace with Redis in production
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    private static final int OTP_EXPIRY_MINUTES = 10;
    private static final int MAX_LOGIN_ATTEMPTS  = 5;
    private static final int LOCK_DURATION_MIN   = 30;

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  OTP helpers
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    /** Holds a one-time password and its expiry timestamp. */
    private record OtpEntry(String code, long expiresAt) {
        boolean isExpired() { return System.currentTimeMillis() > expiresAt; }
    }

    /**
     * Generates a 6-digit OTP, stores it with a 10-minute TTL, and emails it.
     * Always prints the OTP to the server console for easy debugging.
     */
    private void generateAndSendOtp(String email, String recipientName) {
        if (email == null || email.isBlank()) { log.warn("[OTP] Skipped - email blank"); return; }
        String otp       = String.format("%06d", 100000 + new Random().nextInt(900000));
        long   expiresAt = System.currentTimeMillis() + (OTP_EXPIRY_MINUTES * 60_000L);
        otpStore.put(email, new OtpEntry(otp, expiresAt));
        log.info("[OTP] CODE={} EMAIL={} EXPIRES_IN={}min", otp, email, OTP_EXPIRY_MINUTES);

        // Send via email â the EmailService handles SMTP and logs success/failure
        emailService.sendOtpEmail(email, recipientName, otp);
    }

    /**
     * Validates an OTP â checks existence, expiry, and correctness.
     * Removes it on success (one-time use). Throws clear errors on failure.
     */
    public void verifyOtp(String email, String submittedOtp) {
        OtpEntry entry = otpStore.get(email);

        if (entry == null)
            throw new IllegalArgumentException(
                "No OTP found for this email. Please request a new one.");

        if (entry.isExpired()) {
            otpStore.remove(email);
            throw new IllegalArgumentException(
                "OTP has expired (valid for " + OTP_EXPIRY_MINUTES + " min). Please request a new one.");
        }

        if (!entry.code().equals(submittedOtp.trim()))
            throw new IllegalArgumentException("Incorrect OTP. Please check and try again.");

        // â Valid â remove immediately (single use)
        otpStore.remove(email);
        log.info("[OTP] â Verified successfully for {}", email);
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  JWT helpers
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    /** Builds an AuthResponse with fresh access + refresh tokens for a given user. */
    private AuthResponse buildAuthResponse(User user) {
        String access  = tokenProvider.generateAccessToken(
                user.getId(), user.getEmail(), user.getRole());
        String refresh = tokenProvider.generateRefreshToken(user.getId());
        user.setRefreshToken(refresh);
        userRepo.save(user);
        return AuthResponse.builder()
                .accessToken(access)
                .refreshToken(refresh)
                .user(toUserResponse(user))
                .build();
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  Registration
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    public AuthResponse register(RegisterRequest req) {
        String email = req.getEmail() == null ? null : req.getEmail().trim().toLowerCase();
        if (email == null || email.isBlank()) throw new IllegalArgumentException("Email is required.");
        if (userRepo.existsByEmail(email)) throw new IllegalArgumentException("An account with this email already exists.");
        String rawRole = req.getRole(); String role = (rawRole != null && !rawRole.isBlank()) ? rawRole.toUpperCase() : "USER";
        if (!role.equals("USER") && !role.equals("PROVIDER") && !role.equals("ADMIN")) role = "USER";
        String firstName = req.getFirstName() == null ? "" : req.getFirstName().trim();
        String lastName  = req.getLastName()  == null ? "" : req.getLastName().trim();

        User user = User.builder()
                .email(email)
                .password(encoder.encode(req.getPassword()))
                .firstName(firstName)
                .lastName(lastName)
                .phone(req.getPhone())
                .role(role)
                .status("ACTIVE")
                .emailVerified(false)
                .provider("local")
                .failedLoginAttempts(0)
                .loyaltyPoints(0)
                .healthScore(0)
                .referralCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .build();
        user = userRepo.save(user);

        // Auto-create Provider profile when role is PROVIDER
        if ("PROVIDER".equals(role)) {
            autoCreateProviderProfile(user);
        }

        // Generate + send email OTP â welcome email is sent after OTP is verified
        generateAndSendOtp(user.getEmail(), firstName.isBlank() ? "there" : firstName);
        log.info("[Auth] Registered (awaiting OTP): {}", email);
        return AuthResponse.builder().requiresVerification(true).pendingEmail(email).build();
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  Login
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    public AuthResponse login(LoginRequest req, String ip, String device, String browser) {
        User user = userRepo.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        // Account lockout check
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now()))
            throw new IllegalStateException(
                "Account is locked until " + user.getLockedUntil() +
                ". Reset your password or wait.");

        // Wrong password
        if (!encoder.matches(req.getPassword(), user.getPassword())) {
            int attempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(attempts);

            if (attempts >= MAX_LOGIN_ATTEMPTS) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(LOCK_DURATION_MIN));
                user.setFailedLoginAttempts(0);
                userRepo.save(user);
                emailService.sendAccountLockedEmail(user.getEmail(), user.getFirstName());
                throw new IllegalStateException(
                    "Account locked after " + MAX_LOGIN_ATTEMPTS +
                    " failed attempts. Try again in " + LOCK_DURATION_MIN + " minutes.");
            }

            userRepo.save(user);
            int remaining = MAX_LOGIN_ATTEMPTS - attempts;
            throw new IllegalArgumentException(
                "Invalid email or password. " + remaining + " attempt(s) remaining.");
        }

        // â Correct password â reset counters
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepo.save(user);

        // ââ Email verification gate ââââââââââââââââââââââââââââââââââââââââââ
        // If the user's email is not yet verified, send an OTP and ask them
        // to verify before issuing a JWT.  The client should show the OTP
        // entry screen; after the user submits the code it calls
        // POST /api/auth/verify-otp and receives a full AuthResponse with tokens.
        if (!user.isEmailVerified()) {
            generateAndSendOtp(user.getEmail(), user.getFirstName());
            log.info("[Auth] Login blocked â email not verified for {}. OTP sent.", user.getEmail());
            return AuthResponse.builder()
                    .requiresVerification(true)
                    .pendingEmail(user.getEmail())
                    .build();
        }
        // ââââââââââââââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

        // Async login alert email (best-effort)
        emailService.sendLoginAlert(
            user.getEmail(), user.getFirstName(),
            device, browser, ip != null ? ip : "Unknown");

        // Audit log (best-effort)
        try {
            auditLogRepo.save(AuditLog.builder()
                    .actorId(user.getId()).actorRole(user.getRole())
                    .action("USER_LOGIN").ipAddress(ip)
                    .userAgent(browser + " / " + device)
                    .build());
        } catch (Exception ex) {
            log.warn("[Audit] Could not write login audit: {}", ex.getMessage());
        }

        log.info("[Auth] Login success: {} | {} | {}", user.getEmail(), device, ip);
        return buildAuthResponse(user);
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  Token refresh
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    public AuthResponse refreshToken(String refreshToken) {
        if (!tokenProvider.validateRefreshToken(refreshToken))
            throw new IllegalArgumentException("Invalid or expired refresh token.");

        String userId = tokenProvider.getUserIdFromToken(refreshToken);
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        if (!refreshToken.equals(user.getRefreshToken()))
            throw new IllegalArgumentException("Refresh token has been revoked.");

        return buildAuthResponse(user);
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  OTP â send / verify / resend
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    /** Generic OTP send (used for forgot-password and manual triggers) */
    public void sendOtp(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("No account found with this email."));
        generateAndSendOtp(email, user.getFirstName());
    }

    /** Step 1 of password reset â sends OTP to the email */
    public void forgotPassword(String email) {
        sendOtp(email);
    }

    /**
     * Verifies the email-verification OTP sent at registration.
     * Marks account emailVerified = true and returns fresh JWT tokens.
     */
    public AuthResponse verifyEmailOtp(String email, String otp) {
        String normalEmail = email == null ? null : email.trim().toLowerCase();
        if (normalEmail == null || normalEmail.isBlank())
            throw new IllegalArgumentException("Email is required.");

        verifyOtp(normalEmail, otp);

        User user = userRepo.findByEmail(normalEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                    "No account found. Please register first."));

        boolean firstVerification = !user.isEmailVerified();
        user.setEmailVerified(true);
        userRepo.save(user);

        if (firstVerification) {
            String name = (user.getFirstName() != null && !user.getFirstName().isBlank())
                    ? user.getFirstName() : "there";
            emailService.sendWelcomeEmail(user.getEmail(), name);
            log.info("[Auth] Email verified for: {}", normalEmail);
        } else {
            log.info("[Auth] Email re-verified for: {}", normalEmail);
        }

        return buildAuthResponse(user);
    }

    /**
     * Resends the email-verification OTP.
     * Only works for accounts whose email is not yet verified.
     */
    public Map<String, String> resendVerificationOtp(String email) {
        String normalEmail = email == null ? null : email.trim().toLowerCase();
        if (normalEmail == null || normalEmail.isBlank())
            throw new IllegalArgumentException("Email is required.");

        User user = userRepo.findByEmail(normalEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                    "No account found with this email. Please register first."));

        if (user.isEmailVerified())
            throw new IllegalStateException("This email is already verified. Please sign in.");

        String name = (user.getFirstName() != null && !user.getFirstName().isBlank())
                ? user.getFirstName() : "there";
        generateAndSendOtp(normalEmail, name);
        return Map.of("message",
            "New code sent. Check your email or the server console.");
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  Password management
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    public void resetPassword(String email, String otp, String newPassword) {
        if (newPassword == null || newPassword.length() < 8)
            throw new IllegalArgumentException("Password must be at least 8 characters.");
        verifyOtp(email, otp);
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        user.setPassword(encoder.encode(newPassword));
        userRepo.save(user);
        log.info("[Auth] Password reset: {}", email);
    }

    public void changePassword(String userId, String oldPassword, String newPassword) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        if (!encoder.matches(oldPassword, user.getPassword()))
            throw new IllegalArgumentException("Current password is incorrect.");
        if (newPassword == null || newPassword.length() < 8)
            throw new IllegalArgumentException("New password must be at least 8 characters.");
        user.setPassword(encoder.encode(newPassword));
        userRepo.save(user);
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  Current user
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    public UserResponse getMe(String userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return toUserResponse(user);
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  Mapper
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ


    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  #21 Provider registration
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    public AuthResponse registerProvider(Map<String, Object> body) {
        String email     = (String) body.get("email");
        String password  = (String) body.getOrDefault("password", "Provider@123");
        String firstName = (String) body.getOrDefault("firstName", "");
        String lastName  = (String) body.getOrDefault("lastName", "");

        if (userRepo.existsByEmail(email))
            throw new IllegalArgumentException("Email already registered.");

        User user = User.builder()
                .email(email).password(encoder.encode(password))
                .firstName(firstName).lastName(lastName)
                .role("PROVIDER").status("ACTIVE").emailVerified(false)
                .provider("local").failedLoginAttempts(0).loyaltyPoints(0)
                .healthScore(0).referralCode(UUID.randomUUID().toString().substring(0,8).toUpperCase())
                .build();
        user = userRepo.save(user);
        // Auto-create Provider profile
        autoCreateProviderProfile(user,
                (String) body.getOrDefault("phone", ""),
                (String) body.getOrDefault("specialization", ""),
                (String) body.getOrDefault("licenseNumber", ""),
                (String) body.getOrDefault("clinicName", ""),
                (String) body.getOrDefault("address", ""));
        generateAndSendOtp(email, firstName);
        return buildAuthResponse(user);
    }

    // ── Helper: auto-create Provider document from User ──────────────
    private void autoCreateProviderProfile(User user) {
        autoCreateProviderProfile(user, null, null, null, null, null);
    }

    private void autoCreateProviderProfile(User user, String phone,
            String specialization, String licenseNumber,
            String clinicName, String address) {
        try {
            if (providerRepo.findByUserId(user.getId()).isPresent()) return; // already exists
            Provider p = Provider.builder()
                    .userId(user.getId())
                    .firstName(user.getFirstName())
                    .lastName(user.getLastName() != null ? user.getLastName() : "")
                    .email(user.getEmail())
                    .phone(phone != null ? phone : user.getPhone())
                    .specialization(specialization)
                    .licenseNumber(licenseNumber)
                    .clinicName(clinicName)
                    .address(address)
                    .approved(false)
                    .status("PENDING")
                    .rating(0.0)
                    .totalRatings(0)
                    .totalAppointments(0)
                    .totalRevenue(0.0)
                    .walletBalance(0.0)
                    .subscriptionTier("BASIC")
                    .build();
            providerRepo.save(p);
            log.info("[Auth] Auto-created Provider profile for userId={}", user.getId());
        } catch (Exception e) {
            log.warn("[Auth] Could not auto-create Provider profile: {}", e.getMessage());
        }
    }

    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ
    //  Google Sign-In â ID token verification (#4 GSI flow)
    // âââââââââââââââââââââââââââââââââââââââââââââââââââââââââ

    /**
     * Verifies a Google ID token issued by the GSI frontend SDK,
     * upserts the user in MongoDB, and returns AppointMed JWT tokens.
     *
     * Verification strategy:
     *  - Calls Google's tokeninfo endpoint (simple, no extra dependencies).
     *  - In production replace with the google-auth-library or
     *    com.google.api-client GoogleIdTokenVerifier for full local verification.
     */
    public AuthResponse loginWithGoogleIdToken(String idToken) {
        if (idToken == null || idToken.isBlank())
            throw new IllegalArgumentException("Google ID token is required.");

        try {
            // ââ Verify token with Google ââââââââââââââââââââââââââââââââââââââ
            String url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken;
            java.net.http.HttpClient client = java.net.http.HttpClient.newHttpClient();
            java.net.http.HttpRequest req = java.net.http.HttpRequest.newBuilder()
                    .uri(java.net.URI.create(url))
                    .GET().build();
            java.net.http.HttpResponse<String> resp =
                    client.send(req, java.net.http.HttpResponse.BodyHandlers.ofString());

            if (resp.statusCode() != 200)
                throw new IllegalArgumentException("Invalid Google ID token.");

            // Parse JSON payload
            String body = resp.body();
            String email  = extractJsonField(body, "email");
            String name   = extractJsonField(body, "name");
            String sub    = extractJsonField(body, "sub");
            String picture = extractJsonField(body, "picture");

            if (email == null || email.isBlank())
                throw new IllegalArgumentException("Google token does not contain an email address.");

            // ââ Upsert user âââââââââââââââââââââââââââââââââââââââââââââââââââ
            User user = userRepo.findByEmail(email).orElseGet(() -> {
                String[] parts = (name != null ? name : "Google User").split(" ", 2);
                return User.builder()
                        .email(email)
                        .firstName(parts[0])
                        .lastName(parts.length > 1 ? parts[1] : "")
                        .role("USER")
                        .status("ACTIVE")
                        .emailVerified(true)     // Google accounts are pre-verified
                        .provider("google")
                        .providerId(sub)
                        .photo(picture)
                        .referralCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                        .failedLoginAttempts(0)
                        .loyaltyPoints(0)
                        .healthScore(0)
                        .build();
            });

            // Sync photo / provider info on every login
            if (picture != null && !picture.isBlank()) user.setPhoto(picture);
            user.setEmailVerified(true);
            user.setProvider("google");
            userRepo.save(user);

            log.info("[Auth] Google Sign-In: {}", email);
            return buildAuthResponse(user);

        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            log.warn("[Auth] Google token verification failed: {}", e.getMessage());
            throw new IllegalArgumentException("Google Sign-In failed. Please try again.");
        }
    }

    /** Minimal JSON field extractor â avoids adding a JSON library dependency. */
    private String extractJsonField(String json, String field) {
        String key = "\"" + field + "\":\"";
        int start  = json.indexOf(key);
        if (start < 0) return null;
        start += key.length();
        int end = json.indexOf('"', start);
        return end > start ? json.substring(start, end) : null;
    }

    public static UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .photo(user.getPhoto())
                .role(user.getRole())
                .status(user.getStatus())
                .emailVerified(user.isEmailVerified())
                .twoFactorEnabled(user.isTwoFactorEnabled())
                .loyaltyPoints(user.getLoyaltyPoints())
                .healthScore(user.getHealthScore())
                .referralCode(user.getReferralCode())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
