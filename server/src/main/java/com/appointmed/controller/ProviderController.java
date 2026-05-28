package com.appointmed.controller;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.*;

/**
 * Provider controller — features #21-#30, #41-#50, #141-#143
 */
@RestController
@RequiredArgsConstructor
public class ProviderController {

    private final ProviderRepository    providerRepo;
    private final ReviewRepository      reviewRepo;
    private final AppointmentRepository appointmentRepo;
    private final AppointmentService    appointmentService;
    private final com.appointmed.repository.UserRepository userRepository;

    // ── #23 Public provider listing / search ──
    @GetMapping("/api/providers")
    public ResponseEntity<?> listProviders(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String specialization,
            @RequestParam(defaultValue = "") String location,
            @RequestParam(defaultValue = "rating") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        List<Provider> all = providerRepo.findAll().stream()
                .filter(p -> p.isApproved() && "ACTIVE".equals(p.getStatus()))
                .filter(p -> search.isBlank() || 
                        (p.getFirstName() + " " + p.getLastName()).toLowerCase().contains(search.toLowerCase()) ||
                        (p.getSpecialization() != null && p.getSpecialization().toLowerCase().contains(search.toLowerCase())))
                .filter(p -> specialization.isBlank() || 
                        (p.getSpecialization() != null && p.getSpecialization().equalsIgnoreCase(specialization)))
                .sorted((a, b) -> switch (sort) {
                    case "rating"  -> Double.compare(b.getRating(), a.getRating());
                    case "price"   -> Double.compare(a.getConsultationFee(), b.getConsultationFee());
                    case "reviews" -> Integer.compare(b.getTotalRatings(), a.getTotalRatings());
                    default        -> Double.compare(b.getRating(), a.getRating());
                })
                .toList();

        int fromIdx = Math.min(page * size, all.size());
        int toIdx   = Math.min(fromIdx + size, all.size());
        return ResponseEntity.ok(Map.of(
            "content", all.subList(fromIdx, toIdx),
            "totalElements", all.size(), "page", page, "size", size
        ));
    }

    // ── #23 Provider detail ──
    @GetMapping("/api/providers/{id}")
    public ResponseEntity<?> getProvider(@PathVariable String id) {
        return providerRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ── #23 Provider profile (own) ──
    @GetMapping("/api/provider/profile")
    public ResponseEntity<?> myProfile(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        return providerRepo.findByUserId(uid)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/api/provider/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> body,
                                            Authentication auth) {
        String uid = (String) auth.getPrincipal();

        // Fetch existing or create a new Provider document (handles old accounts with no Provider doc)
        com.appointmed.model.User user = null;
        try { user = userRepository.findById(uid).orElse(null); } catch (Exception ignored) {}
        final com.appointmed.model.User finalUser = user;

        Provider p = providerRepo.findByUserId(uid).orElseGet(() -> {
            Provider.ProviderBuilder b = Provider.builder().userId(uid)
                    .approved(false).status("PENDING")
                    .rating(0.0).totalRatings(0).totalAppointments(0)
                    .totalRevenue(0.0).walletBalance(0.0).subscriptionTier("BASIC");
            if (finalUser != null) {
                b.firstName(finalUser.getFirstName())
                 .lastName(finalUser.getLastName() != null ? finalUser.getLastName() : "")
                 .email(finalUser.getEmail())
                 .phone(finalUser.getPhone());
            }
            return b.build();
        });

        // String fields
        if (body.containsKey("firstName"))      p.setFirstName(str(body.get("firstName")));
        if (body.containsKey("lastName"))       p.setLastName(str(body.get("lastName")));
        if (body.containsKey("bio"))            p.setBio(str(body.get("bio")));
        if (body.containsKey("specialization")) p.setSpecialization(str(body.get("specialization")));
        if (body.containsKey("clinicName"))     p.setClinicName(str(body.get("clinicName")));
        if (body.containsKey("address"))        p.setAddress(str(body.get("address")));
        if (body.containsKey("phone"))          p.setPhone(str(body.get("phone")));
        if (body.containsKey("licenseNumber"))  p.setLicenseNumber(str(body.get("licenseNumber")));
        if (body.containsKey("qualifications")) p.setLicenseNumber(str(body.get("qualifications")));
        if (body.containsKey("languages"))      p.setBio(p.getBio() != null
                ? p.getBio() : str(body.get("languages")));

        // Safe numeric parsing — handles empty string, null, Integer, Double
        if (body.containsKey("consultationFee")) p.setConsultationFee(toDouble(body.get("consultationFee")));
        if (body.containsKey("bufferMinutes"))   p.setBufferMinutes(toInt(body.get("bufferMinutes")));
        if (body.containsKey("experience"))      p.setSlotDurationMinutes(toInt(body.get("experience")));

        return ResponseEntity.ok(providerRepo.save(p));
    }

    // ── Safe type-conversion helpers ────────────────────────────────────────
    private static String str(Object v) {
        return v == null ? null : v.toString();
    }
    private static double toDouble(Object v) {
        if (v == null) return 0.0;
        if (v instanceof Number) return ((Number) v).doubleValue();
        try { return Double.parseDouble(v.toString().trim()); } catch (Exception e) { return 0.0; }
    }
    private static int toInt(Object v) {
        if (v == null) return 0;
        if (v instanceof Number) return ((Number) v).intValue();
        try { return Integer.parseInt(v.toString().trim()); } catch (Exception e) { return 0; }
    }

    // ── Upload photo ──
    @PostMapping("/api/provider/profile/photo")
    public ResponseEntity<?> uploadPhoto(@RequestParam("file") MultipartFile file,
                                          Authentication auth) throws Exception {
        String uid = (String) auth.getPrincipal();
        String dir = "./uploads/photos/";
        new File(dir).mkdirs();
        String fname = "provider_" + uid + "_" + file.getOriginalFilename();
        Files.write(Paths.get(dir + fname), file.getBytes());
        Provider p = providerRepo.findByUserId(uid).orElseThrow();
        p.setPhoto("/uploads/photos/" + fname);
        providerRepo.save(p);
        return ResponseEntity.ok(Map.of("photo", p.getPhoto()));
    }

    // ── #26 Service menu ──
    @GetMapping("/api/provider/services")
    public ResponseEntity<?> getServices(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        return providerRepo.findByUserId(uid)
                .map(p -> ResponseEntity.ok(Map.of(
                    "services", p.getServiceMenu() != null ? p.getServiceMenu() : List.of(),
                    "consultationFee", p.getConsultationFee())))
                .orElse(ResponseEntity.ok(Map.of("services", List.of(), "consultationFee", 0)));
    }

    @PutMapping("/api/provider/services")
    public ResponseEntity<?> updateServices(@RequestBody Map<String, Object> body,
                                             Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElseThrow();
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> services = (List<Map<String, Object>>) body.get("services");
        if (services != null) p.setServiceMenu(services);
        if (body.containsKey("consultationFee"))
            p.setConsultationFee(toDouble(body.get("consultationFee")));
        return ResponseEntity.ok(providerRepo.save(p));
    }

    // ── #24/#25 Availability & blackout dates ──
    @GetMapping("/api/provider/blackout")
    public ResponseEntity<?> getBlackouts(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        return providerRepo.findByUserId(uid)
                .map(p -> ResponseEntity.ok(Map.of(
                    "blackoutDates", p.getBlackoutDates() != null ? p.getBlackoutDates() : List.of())))
                .orElse(ResponseEntity.ok(Map.of("blackoutDates", List.of())));
    }

    @PostMapping("/api/provider/blackout")
    public ResponseEntity<?> addBlackout(@RequestBody Map<String, String> body, Authentication auth) {
        String uid  = (String) auth.getPrincipal();
        String date = body.get("date");
        Provider p  = providerRepo.findByUserId(uid).orElseThrow();
        if (p.getBlackoutDates() == null) p.setBlackoutDates(new ArrayList<>());
        if (!p.getBlackoutDates().contains(date)) p.getBlackoutDates().add(date);
        providerRepo.save(p);
        return ResponseEntity.ok(Map.of("message", "Blackout date added", "date", date));
    }

    @DeleteMapping("/api/provider/blackout/{date}")
    public ResponseEntity<?> removeBlackout(@PathVariable String date, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElseThrow();
        if (p.getBlackoutDates() != null) p.getBlackoutDates().remove(date);
        providerRepo.save(p);
        return ResponseEntity.ok(Map.of("message", "Blackout date removed"));
    }

    // ── #27 Reviews for provider ──
    @GetMapping("/api/providers/{id}/reviews")
    public ResponseEntity<?> providerReviews(@PathVariable String id,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(reviewRepo.findByProviderId(id,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))));
    }

    @PostMapping("/api/reviews")
    public ResponseEntity<?> submitReview(@RequestBody Map<String, Object> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Review review = Review.builder()
                .userId(uid)
                .providerId((String) body.get("providerId"))
                .appointmentId((String) body.get("appointmentId"))
                .rating(((Number) body.getOrDefault("rating", 5)).intValue())
                .comment((String) body.getOrDefault("comment", ""))
                .sentiment(analyzeSentiment((String) body.getOrDefault("comment", "")))
                .build();
        Review saved = reviewRepo.save(review);
        // Update provider avg rating
        providerRepo.findById(review.getProviderId()).ifPresent(p -> {
            List<Review> all = reviewRepo.findByProviderId(p.getId());
            double avg = all.stream().mapToInt(Review::getRating).average().orElse(0);
            p.setRating(Math.round(avg * 10.0) / 10.0);
            p.setTotalRatings(all.size());
            providerRepo.save(p);
        });
        return ResponseEntity.ok(saved);
    }

    // ── #110 Provider responds to review ──
    @PutMapping("/api/reviews/{id}/response")
    public ResponseEntity<?> respondToReview(@PathVariable String id,
                                              @RequestBody Map<String, String> body,
                                              Authentication auth) {
        Review review = reviewRepo.findById(id).orElseThrow();
        review.setProviderResponse(body.get("response"));
        return ResponseEntity.ok(reviewRepo.save(review));
    }

    // ── #29 Provider analytics ──
    @GetMapping("/api/provider/stats")
    public ResponseEntity<?> providerStats(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElse(null);
        if (p == null) return ResponseEntity.ok(Map.of());
        List<Appointment> appts = appointmentRepo.findByProviderId(p.getId());
        long today = appts.stream().filter(a -> a.getStartTime() != null
                && a.getStartTime().toLocalDate().equals(java.time.LocalDate.now())).count();
        return ResponseEntity.ok(Map.of(
            "todayCount", today, "totalAppointments", p.getTotalAppointments(),
            "totalEarnings", p.getTotalRevenue(), "rating", p.getRating(),
            "reviewCount", p.getTotalRatings(), "walletBalance", p.getWalletBalance()
        ));
    }

    // ── #141 Provider wallet ──
    @GetMapping("/api/provider/wallet")
    public ResponseEntity<?> getWallet(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElseThrow();
        return ResponseEntity.ok(Map.of(
            "balance", p.getWalletBalance(), "pendingPayout", p.getTotalRevenue() * 0.10,
            "bankAccountNumber", p.getBankAccountNumber() != null ? p.getBankAccountNumber() : "",
            "bankIfsc", p.getBankIfsc() != null ? p.getBankIfsc() : ""
        ));
    }

    // ── #142 Bank account linking ──
    @PutMapping("/api/provider/wallet/bank")
    public ResponseEntity<?> linkBankAccount(@RequestBody Map<String, String> body, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElseThrow();
        p.setBankAccountNumber(body.get("bankAccountNumber"));
        p.setBankIfsc(body.get("bankIfsc"));
        p.setBankAccountName(body.get("bankAccountName"));
        providerRepo.save(p);
        return ResponseEntity.ok(Map.of("message", "Bank account linked successfully"));
    }

    // ── Provider appointments ──
    @GetMapping("/api/appointments/provider")
    public ResponseEntity<?> providerAppointments(
            @RequestParam(defaultValue = "all") String filter, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElse(null);
        if (p == null) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(appointmentService.getProviderAppointments(p.getId(), filter));
    }

    @PatchMapping("/api/appointments/{id}/complete")
    public ResponseEntity<?> completeAppointment(@PathVariable String id, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElseThrow();
        return ResponseEntity.ok(appointmentService.complete(id, p.getId()));
    }

    @PatchMapping("/api/appointments/{id}/no-show")
    public ResponseEntity<?> markNoShow(@PathVariable String id, Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElseThrow();
        return ResponseEntity.ok(appointmentService.markNoShow(id, p.getId()));
    }

    // ── #144 Appointment confirmation ──
    @PatchMapping("/api/appointments/{id}/confirm")
    public ResponseEntity<?> confirmAppointment(@PathVariable String id, Authentication auth) {
        Appointment apt = appointmentRepo.findById(id).orElseThrow();
        apt.setStatus("CONFIRMED");
        appointmentRepo.save(apt);
        return ResponseEntity.ok(apt);
    }

    // ── Revenue analytics ──
    @GetMapping("/api/provider/revenue/weekly")
    public ResponseEntity<?> weeklyRevenue(Authentication auth) {
        String uid = (String) auth.getPrincipal();
        Provider p = providerRepo.findByUserId(uid).orElse(null);
        if (p == null) return ResponseEntity.ok(List.of());
        List<Appointment> completed = appointmentRepo.findByProviderIdAndStatus(p.getId(), "COMPLETED");
        Map<String, Double> byDay = new LinkedHashMap<>();
        String[] days = {"Mon","Tue","Wed","Thu","Fri","Sat","Sun"};
        for (String d : days) byDay.put(d, 0.0);
        completed.stream().filter(a -> a.getStartTime() != null).forEach(a -> {
            String day = days[a.getStartTime().getDayOfWeek().getValue() - 1];
            byDay.merge(day, a.getTotalAmount(), Double::sum);
        });
        return ResponseEntity.ok(byDay.entrySet().stream()
                .map(e -> Map.of("day", e.getKey(), "revenue", e.getValue())).toList());
    }


    private String analyzeSentiment(String text) {
        if (text == null || text.isBlank()) return "NEUTRAL";
        String lower = text.toLowerCase();
        long pos = List.of("great","excellent","amazing","good","wonderful","fantastic","love","best","perfect","happy","satisfied").stream()
                .filter(lower::contains).count();
        long neg = List.of("bad","terrible","awful","horrible","worst","rude","slow","disappointed","unhappy","poor").stream()
                .filter(lower::contains).count();
        if (pos > neg) return "POSITIVE";
        if (neg > pos) return "NEGATIVE";
        return "NEUTRAL";
    }
}