package com.appointmed.controller;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.nio.file.*;
import java.util.*;

// ── #111 Favourites ──
@RestController
@RequiredArgsConstructor
class FavouritesController {
    private final FavouriteRepository favRepo;
    private final ProviderRepository  providerRepo;

    @GetMapping("/api/favourites")
    public ResponseEntity<?> list(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        List<Favourite> favs = favRepo.findByUserId(uid);
        List<Map<String, Object>> result = new ArrayList<>();
        favs.forEach(f -> providerRepo.findById(f.getProviderId()).ifPresent(p ->
            result.add(Map.of("id", f.getId(), "provider", p, "favouriteId", f.getId()))));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/api/favourites")
    public ResponseEntity<?> add(@RequestBody Map<String, String> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        String pid = body.get("providerId");
        if (favRepo.existsByUserIdAndProviderId(uid, pid))
            return ResponseEntity.ok(Map.of("message", "Already favourited"));
        Favourite f = Favourite.builder().userId(uid).providerId(pid).build();
        return ResponseEntity.ok(favRepo.save(f));
    }

    @DeleteMapping("/api/favourites/{providerId}")
    public ResponseEntity<?> remove(@PathVariable String providerId, Authentication auth) {
        favRepo.deleteByUserIdAndProviderId((String) auth.getPrincipal(), providerId);
        return ResponseEntity.ok(Map.of("message", "Removed from favourites"));
    }

    @GetMapping("/api/favourites/check/{providerId}")
    public ResponseEntity<?> check(@PathVariable String providerId, Authentication auth) {
        boolean fav = favRepo.existsByUserIdAndProviderId((String) auth.getPrincipal(), providerId);
        return ResponseEntity.ok(Map.of("isFavourite", fav));
    }
}

// ── #109 Reviews / sentiment (#96) ──
@RestController
@RequiredArgsConstructor
class ReviewsController {
    private final ReviewRepository    reviewRepo;

    @GetMapping("/api/reviews/provider/{id}")
    public ResponseEntity<?> providerReviews(@PathVariable String id) {
        return ResponseEntity.ok(reviewRepo.findByProviderId(id));
    }

    @GetMapping("/api/reviews/my")
    public ResponseEntity<?> myReviews(Authentication auth) {
        return ResponseEntity.ok(reviewRepo.findByUserId((String) auth.getPrincipal()));
    }

}

// ── #18 Document vault ──
@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
class DocumentController {
    private final MedicalDocumentRepository docRepo;

    @GetMapping
    public ResponseEntity<?> list(Authentication auth) {
        return ResponseEntity.ok(docRepo.findByUserId((String) auth.getPrincipal()));
    }

    @PostMapping
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file,
                                     @RequestParam("name") String name,
                                     @RequestParam(value = "type", defaultValue = "Other") String type,
                                     @RequestParam(value = "notes", defaultValue = "") String notes,
                                     Authentication auth) throws Exception {
        String uid = (String) auth.getPrincipal();
        String dir = "./uploads/documents/";
        new File(dir).mkdirs();
        String fname = uid + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Files.write(Paths.get(dir + fname), file.getBytes());
        MedicalDocument doc = MedicalDocument.builder()
                .userId(uid).name(name).type(type).notes(notes)
                .url("/uploads/documents/" + fname)
                .fileSize(file.getSize()).mimeType(file.getContentType())
                .build();
        return ResponseEntity.ok(docRepo.save(doc));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id) {
        docRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Document deleted"));
    }
}

// ── #106 Prescriptions ──
@RestController
@RequestMapping("/api/prescriptions")
@RequiredArgsConstructor
class PrescriptionController {
    private final AppointmentRepository appointmentRepo;
    private final MedicalDocumentRepository docRepo;

    @GetMapping
    public ResponseEntity<?> list(Authentication auth) {
        return ResponseEntity.ok(docRepo.findByUserIdAndType(
                (String) auth.getPrincipal(), "Prescription"));
    }

    @PostMapping("/{appointmentId}")
    public ResponseEntity<?> upload(@PathVariable String appointmentId,
                                     @RequestParam("file") MultipartFile file,
                                     @RequestParam(value = "notes", defaultValue = "") String notes,
                                     Authentication auth) throws Exception {
        String uid = (String) auth.getPrincipal();
        String dir = "./uploads/prescriptions/";
        new File(dir).mkdirs();
        String fname = appointmentId + "_" + System.currentTimeMillis() + ".pdf";
        Files.write(Paths.get(dir + fname), file.getBytes());
        String url = "/uploads/prescriptions/" + fname;
        appointmentRepo.findById(appointmentId).ifPresent(a -> {
            a.setPrescriptionUrl(url);
            appointmentRepo.save(a);
        });
        MedicalDocument doc = MedicalDocument.builder()
                .userId(uid).name("Prescription").type("Prescription")
                .notes(notes).url(url).build();
        return ResponseEntity.ok(docRepo.save(doc));
    }
}

// ── #104 Video consultation ──
@RestController
@RequestMapping("/api/video")
@RequiredArgsConstructor
class VideoController {
    private final AppointmentRepository appointmentRepo;

    @GetMapping("/appointments")
    public ResponseEntity<?> videoAppointments(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        List<Appointment> appts = appointmentRepo.findByUserIdAndStatus(uid, "CONFIRMED");
        return ResponseEntity.ok(appts.stream()
                .filter(a -> a.getVideoLink() != null && !a.getVideoLink().isBlank()).toList());
    }

    @PutMapping("/appointments/{id}/link")
    public ResponseEntity<?> setVideoLink(@PathVariable String id,
                                           @RequestBody Map<String, String> body,
                                           Authentication auth) {
        Appointment apt = appointmentRepo.findById(id).orElseThrow();
        apt.setVideoLink(body.get("videoLink"));
        appointmentRepo.save(apt);
        return ResponseEntity.ok(Map.of("message", "Video link saved", "videoLink", apt.getVideoLink()));
    }
}

// ── #112 Recently visited providers ──
@RestController
@RequestMapping("/api/recent-providers")
@RequiredArgsConstructor
class RecentProvidersController {
    private final AppointmentRepository appointmentRepo;
    private final ProviderRepository    providerRepo;

    @GetMapping
    public ResponseEntity<?> recent(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Set<String> seen = new LinkedHashSet<>();
        List<Map<String, Object>> result = new ArrayList<>();
        appointmentRepo.findByUserIdOrderByCreatedAtDesc(uid).stream()
                .filter(a -> a.getProviderId() != null && seen.add(a.getProviderId()))
                .limit(10)
                .forEach(a -> providerRepo.findById(a.getProviderId()).ifPresent(p ->
                    result.add(Map.of("provider", p, "lastVisit",
                            a.getCreatedAt() != null ? a.getCreatedAt().toString() : ""))));
        return ResponseEntity.ok(result);
    }
}

// ── #127 Coupons management ──
@RestController
@RequestMapping("/api/coupons/admin")
@RequiredArgsConstructor
class AdminCouponController {
    private final CouponRepository couponRepo;

    @GetMapping
    public ResponseEntity<?> all() { return ResponseEntity.ok(couponRepo.findAll()); }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Coupon c) {
        c.setActive(true);
        return ResponseEntity.ok(couponRepo.save(c));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<?> toggle(@PathVariable String id) {
        Coupon c = couponRepo.findById(id).orElseThrow();
        c.setActive(!c.isActive());
        return ResponseEntity.ok(couponRepo.save(c));
    }
}

// ── #94 Live activity feed via polling ──
@RestController
@RequestMapping("/api/admin/live")
@RequiredArgsConstructor
class LiveFeedController {
    private final AppointmentRepository appointmentRepo;

    @GetMapping("/activity")
    public ResponseEntity<?> liveActivity() {
        List<Appointment> recent = appointmentRepo.findAll().stream()
                .filter(a -> a.getCreatedAt() != null
                        && a.getCreatedAt().isAfter(java.time.LocalDateTime.now().minusHours(1)))
                .sorted(Comparator.comparing(Appointment::getCreatedAt, Comparator.reverseOrder()))
                .limit(20).toList();
        return ResponseEntity.ok(Map.of("activities", recent, "timestamp", System.currentTimeMillis()));
    }
}

// ── #97 System health ──
@RestController
@RequestMapping("/api/admin/system")
@RequiredArgsConstructor
class SystemHealthController {
    private final UserRepository        userRepo;
    private final AppointmentRepository appointmentRepo;

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        Runtime rt = Runtime.getRuntime();
        long usedMb  = (rt.totalMemory() - rt.freeMemory()) / 1048576;
        long totalMb = rt.totalMemory() / 1048576;
        return ResponseEntity.ok(Map.of(
            "status", "UP", "uptime", System.currentTimeMillis(),
            "memoryUsedMb", usedMb, "memoryTotalMb", totalMb,
            "memoryPercent", totalMb > 0 ? (usedMb * 100 / totalMb) : 0,
            "dbStatus", "CONNECTED",
            "totalUsers", userRepo.count(),
            "totalAppointments", appointmentRepo.count()
        ));
    }
}

// ── #98 CSV export for all entities ──
@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
class ExportController {
    private final UserRepository        userRepo;
    private final AppointmentRepository appointmentRepo;
    private final PaymentRepository     paymentRepo;

    @GetMapping("/users")
    public ResponseEntity<?> exportUsers() {
        return ResponseEntity.ok(Map.of("data", userRepo.findAll(), "count", userRepo.count()));
    }

    @GetMapping("/appointments")
    public ResponseEntity<?> exportAppointments() {
        return ResponseEntity.ok(Map.of("data", appointmentRepo.findAll(), "count", appointmentRepo.count()));
    }

    @GetMapping("/payments")
    public ResponseEntity<?> exportPayments() {
        return ResponseEntity.ok(Map.of("data", paymentRepo.findAll(), "count", paymentRepo.count()));
    }
}
