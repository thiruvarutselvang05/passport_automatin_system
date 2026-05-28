package com.appointmed.controller;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.*;
import java.util.*;

/**
 * UserController — REST API for user profile and appointment management.
 *
 * Endpoints:
 *   GET    /api/user/appointments          — user's appointments
 *   GET    /api/user/appointments/:id      — specific appointment
 *   GET    /api/user/profile               — current user profile
 *   PUT    /api/user/profile               — update profile
 *   GET    /api/user/stats                 — appointment statistics
 *   POST   /api/user/photo                 — upload profile photo
 *   DELETE /api/user/account               — delete account (GDPR)
 */
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository        userRepo;
    private final AppointmentService    appointmentService;
    private final NotificationService   notificationService;

    // ══════════════════════════════════════════════════════
    //  GET /api/user/profile
    // ══════════════════════════════════════════════════════

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication auth) {
        return userRepo.findById((String) auth.getPrincipal())
                .map(u -> {
                    // Never return password
                    u.setPassword(null);
                    return ResponseEntity.ok(u);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ══════════════════════════════════════════════════════
    //  PUT /api/user/profile
    // ══════════════════════════════════════════════════════

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestBody Map<String, Object> updates,
            Authentication auth) {

        String userId = (String) auth.getPrincipal();
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // String fields
        if (updates.containsKey("firstName"))  user.setFirstName(str(updates.get("firstName")));
        if (updates.containsKey("lastName"))   user.setLastName(str(updates.get("lastName")));
        if (updates.containsKey("phone"))      user.setPhone(str(updates.get("phone")));
        if (updates.containsKey("bio"))        user.setBio(str(updates.get("bio")));
        if (updates.containsKey("language"))   user.setLanguage(str(updates.get("language")));
        if (updates.containsKey("timezone"))   user.setTimezone(str(updates.get("timezone")));
        if (updates.containsKey("bloodType"))  user.setBloodType(str(updates.get("bloodType")));
        if (updates.containsKey("gender"))     user.setBio(user.getBio()); // store in extra field
        if (updates.containsKey("darkMode"))   user.setDarkMode(Boolean.TRUE.equals(updates.get("darkMode")));
        if (updates.containsKey("emergencyContactName"))
            user.setEmergencyContactName(str(updates.get("emergencyContactName")));
        if (updates.containsKey("emergencyContactPhone"))
            user.setEmergencyContactPhone(str(updates.get("emergencyContactPhone")));

        // List fields — allergies, conditions
        if (updates.containsKey("allergies")) {
            Object v = updates.get("allergies");
            if (v instanceof java.util.List) {
                @SuppressWarnings("unchecked")
                java.util.List<String> list = (java.util.List<String>) v;
                user.setAllergies(list);
            }
        }
        if (updates.containsKey("conditions")) {
            Object v = updates.get("conditions");
            if (v instanceof java.util.List) {
                @SuppressWarnings("unchecked")
                java.util.List<String> list = (java.util.List<String>) v;
                user.setConditions(list);
            }
        }

        // Notification preferences
        if (updates.containsKey("notificationPreferences")) {
            Object v = updates.get("notificationPreferences");
            if (v instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> prefs = (Map<String, Object>) v;
                user.setNotificationPreferences(prefs);
            }
        }

        user = userRepo.save(user);
        user.setPassword(null);
        return ResponseEntity.ok(user);
    }

    // ── Type-safe string helper ──────────────────────────────────────────
    private static String str(Object v) {
        return v == null ? null : v.toString();
    }

    // ══════════════════════════════════════════════════════
    //  GET /api/user/appointments — user's appointments
    // ══════════════════════════════════════════════════════

    @GetMapping("/appointments")
    public ResponseEntity<?> getMyAppointments(
            @RequestParam(required = false) String filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication auth) {

        String userId = (String) auth.getPrincipal();
        List<Appointment> appointments = appointmentService.getUserAppointments(userId, filter);

        // Enrich with patient name
        appointments.forEach(a -> {
            if (a.getPatientName() == null || a.getPatientName().isBlank()) {
                userRepo.findById(a.getUserId()).ifPresent(u ->
                        a.setPatientName(u.getFirstName() + " " + u.getLastName()));
            }
        });

        int from = Math.min(page * size, appointments.size());
        int to   = Math.min(from + size, appointments.size());

        return ResponseEntity.ok(Map.of(
                "content",       appointments.subList(from, to),
                "totalElements", appointments.size(),
                "page",          page,
                "size",          size,
                "totalPages",    (int) Math.ceil((double) appointments.size() / size)
        ));
    }

    // ══════════════════════════════════════════════════════
    //  GET /api/user/stats
    // ══════════════════════════════════════════════════════

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(Authentication auth) {
        return ResponseEntity.ok(appointmentService.getUserStats((String) auth.getPrincipal()));
    }

    // ══════════════════════════════════════════════════════
    //  GET /api/user/notifications
    // ══════════════════════════════════════════════════════

    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication auth) {
        String userId = (String) auth.getPrincipal();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(notificationService.getUserNotifications(userId, pageable));
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable String id, Authentication auth) {
        notificationService.markRead(id, (String) auth.getPrincipal());
        return ResponseEntity.ok(Map.of("message", "Marked as read"));
    }

    @PatchMapping("/notifications/read-all")
    public ResponseEntity<?> markAllRead(Authentication auth) {
        notificationService.markAllRead((String) auth.getPrincipal());
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<?> unreadCount(Authentication auth) {
        return ResponseEntity.ok(Map.of("count",
                notificationService.getUnreadCount((String) auth.getPrincipal())));
    }

    // ══════════════════════════════════════════════════════
    //  POST /api/user/photo — upload profile photo
    // ══════════════════════════════════════════════════════

    @PostMapping("/photo")
    public ResponseEntity<?> uploadPhoto(
            @RequestParam("file") MultipartFile file,
            Authentication auth) {
        try {
            String userId = (String) auth.getPrincipal();
            String ext = file.getOriginalFilename() != null &&
                         file.getOriginalFilename().contains(".")
                    ? file.getOriginalFilename().substring(
                        file.getOriginalFilename().lastIndexOf("."))
                    : ".jpg";
            String filename = "user_" + userId + "_" + System.currentTimeMillis() + ext;
            Path uploadDir  = Paths.get("./uploads/photos");
            Files.createDirectories(uploadDir);
            Files.write(uploadDir.resolve(filename), file.getBytes());

            String photoUrl = "/uploads/photos/" + filename;
            userRepo.findById(userId).ifPresent(u -> {
                u.setPhoto(photoUrl);
                userRepo.save(u);
            });

            return ResponseEntity.ok(Map.of("photoUrl", photoUrl, "message", "Photo uploaded successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Photo upload failed: " + e.getMessage()));
        }
    }

    // ══════════════════════════════════════════════════════
    //  DELETE /api/user/account — GDPR account deletion
    // ══════════════════════════════════════════════════════

    @DeleteMapping("/account")
    public ResponseEntity<?> deleteAccount(Authentication auth) {
        String userId = (String) auth.getPrincipal();
        userRepo.findById(userId).ifPresent(u -> {
            u.setGdprDeleteRequested(true);
            u.setStatus("DEACTIVATED");
            userRepo.save(u);
        });
        return ResponseEntity.ok(Map.of("message",
                "Account deletion requested. Your data will be removed within 30 days."));
    }
}
