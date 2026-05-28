package com.appointmed.controller;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.appointmed.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.*;

// ─────────────────────────────────────────────────────────
//  #63 Notification endpoints
// ─────────────────────────────────────────────────────────
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
class NotificationController {
    private final NotificationRepository notifRepo;
    private final NotificationService    notifService;

    @GetMapping
    public ResponseEntity<?> my(@RequestParam(defaultValue = "0") int page,
                                 @RequestParam(defaultValue = "30") int size,
                                 Authentication auth) {
        List<Notification> all = notifRepo.findByUserIdOrderByCreatedAtDesc((String) auth.getPrincipal());
        return ResponseEntity.ok(Map.of("content", all, "totalElements", all.size(),
                "unreadCount", all.stream().filter(n -> !n.isRead()).count()));
    }

    @GetMapping("/my")
    public ResponseEntity<?> myNotifications(Authentication auth) {
        return ResponseEntity.ok(notifRepo.findByUserIdOrderByCreatedAtDesc((String) auth.getPrincipal()));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable String id) {
        notifService.markRead(id);
        return ResponseEntity.ok(Map.of("message", "Marked as read"));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<?> markAllRead(Authentication auth) {
        notifService.markAllRead((String) auth.getPrincipal());
        return ResponseEntity.ok(Map.of("message", "All marked as read"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id) {
        notifRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }

    @PostMapping("/broadcast")
    public ResponseEntity<?> broadcast(@RequestBody Map<String, String> body) {
        notifService.broadcast(body.get("title"), body.get("message"));
        return ResponseEntity.ok(Map.of("message", "Broadcasted"));
    }
}

// ─────────────────────────────────────────────────────────
//  #103 Chat endpoints
// ─────────────────────────────────────────────────────────
@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
class ChatController {
    private final ChatRoomRepository    roomRepo;
    private final ChatMessageRepository msgRepo;
    private final ProviderRepository    providerRepo;

    @GetMapping("/rooms")
    public ResponseEntity<?> getRooms(Authentication auth) {
        String uid  = (String) auth.getPrincipal();
        List<ChatRoom> rooms = roomRepo.findByParticipant(uid);
        return ResponseEntity.ok(rooms);
    }

    @PostMapping("/rooms")
    public ResponseEntity<?> createOrGetRoom(@RequestBody Map<String, String> body,
                                              Authentication auth) {
        String uid        = (String) auth.getPrincipal();
        String providerId = body.get("providerId");
        return roomRepo.findByParticipantsContainingAndParticipantsContaining(uid, providerId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> {
                    ChatRoom room = ChatRoom.builder()
                            .participants(List.of(uid, providerId))
                            .name(providerRepo.findById(providerId)
                                    .map(p -> "Dr. " + p.getFirstName()).orElse("Provider"))
                            .build();
                    return ResponseEntity.ok(roomRepo.save(room));
                });
    }

    @GetMapping("/rooms/{roomId}/messages")
    public ResponseEntity<?> getMessages(@PathVariable String roomId,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(msgRepo.findByRoomIdOrderByCreatedAtDesc(roomId));
    }

    @PostMapping("/rooms/{roomId}/messages")
    public ResponseEntity<?> sendMessage(@PathVariable String roomId,
                                          @RequestBody Map<String, Object> body,
                                          Authentication auth) {
        String uid = (String) auth.getPrincipal();
        ChatMessage msg = ChatMessage.builder()
                .roomId(roomId).senderId(uid)
                .content((String) body.getOrDefault("content", ""))
                .type((String) body.getOrDefault("type", "TEXT"))
                .build();
        ChatMessage saved = msgRepo.save(msg);
        // Update room last message
        roomRepo.findById(roomId).ifPresent(r -> {
            r.setLastMessage(msg.getContent());
            roomRepo.save(r);
        });
        return ResponseEntity.ok(saved);
    }

    @PatchMapping("/messages/{messageId}/read")
    public ResponseEntity<?> markRead(@PathVariable String messageId) {
        msgRepo.findById(messageId).ifPresent(m -> {
            m.setReadAt(java.time.LocalDateTime.now().toString());
            msgRepo.save(m);
        });
        return ResponseEntity.ok(Map.of("message", "Read"));
    }

    @PatchMapping("/messages/{messageId}/react")
    public ResponseEntity<?> reactToMessage(@PathVariable String messageId,
                                             @RequestBody Map<String, String> body) {
        msgRepo.findById(messageId).ifPresent(m -> {
            if (m.getReactions() == null) m.setReactions(new ArrayList<>());
            m.getReactions().add(body.get("emoji"));
            msgRepo.save(m);
        });
        return ResponseEntity.ok(Map.of("message", "Reaction added"));
    }

    @PostMapping("/rooms/{roomId}/voice")
    public ResponseEntity<?> voiceMessage(@PathVariable String roomId,
                                           @RequestParam("audio") MultipartFile file,
                                           Authentication auth) throws Exception {
        String uid = (String) auth.getPrincipal();
        String dir = "./uploads/voice/";
        new java.io.File(dir).mkdirs();
        String fname = roomId + "_" + System.currentTimeMillis() + ".webm";
        java.nio.file.Files.write(java.nio.file.Paths.get(dir + fname), file.getBytes());
        ChatMessage msg = ChatMessage.builder()
                .roomId(roomId).senderId(uid)
                .content("Voice message").type("VOICE")
                .audioUrl("/uploads/voice/" + fname)
                .build();
        return ResponseEntity.ok(msgRepo.save(msg));
    }
}

// ─────────────────────────────────────────────────────────
//  #51-#56, #59 Payment endpoints
// ─────────────────────────────────────────────────────────
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
class PaymentController {
    private final PaymentService     paymentService;
    private final PaymentRepository  paymentRepo;

    @GetMapping("/user")
    public ResponseEntity<?> myPayments(Authentication auth) {
        return ResponseEntity.ok(paymentRepo.findByUserIdOrderByCreatedAtDesc(
                (String) auth.getPrincipal()));
    }

    @GetMapping("/my")
    public ResponseEntity<?> myPaymentsAlt(Authentication auth) {
        return ResponseEntity.ok(paymentRepo.findByUserIdOrderByCreatedAtDesc(
                (String) auth.getPrincipal()));
    }

    @GetMapping("/summary")
    public ResponseEntity<?> summary(Authentication auth) {
        return ResponseEntity.ok(paymentService.getBudgetAnalytics((String) auth.getPrincipal()));
    }

    @GetMapping("/my/stats")
    public ResponseEntity<?> myStats(Authentication auth) {
        return ResponseEntity.ok(paymentService.getBudgetAnalytics((String) auth.getPrincipal()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> analytics(Authentication auth) {
        return ResponseEntity.ok(paymentService.getBudgetAnalytics((String) auth.getPrincipal()));
    }

    @PostMapping
    public ResponseEntity<?> processPayment(@RequestBody Map<String, Object> body, Authentication auth) {
        return ResponseEntity.ok(paymentService.processPayment((String) auth.getPrincipal(), body));
    }

    // ── Razorpay: Step 1 — create order ──
    @PostMapping("/razorpay/order")
    public ResponseEntity<?> createRazorpayOrder(@RequestBody Map<String, Object> body, Authentication auth) {
        return ResponseEntity.ok(paymentService.createRazorpayOrder((String) auth.getPrincipal(), body));
    }

    // ── Razorpay: Step 2 — verify & capture payment after checkout ──
    @PostMapping("/razorpay/verify")
    public ResponseEntity<?> verifyRazorpayPayment(@RequestBody Map<String, String> body, Authentication auth) {
        return ResponseEntity.ok(paymentService.verifyAndCapturePayment((String) auth.getPrincipal(), body));
    }

    // ── Razorpay: Step 3 — mark failed (called by frontend on payment.failed event) ──
    @PostMapping("/razorpay/failed")
    public ResponseEntity<?> razorpayFailed(@RequestBody Map<String, String> body) {
        String orderId   = body.getOrDefault("razorpay_order_id", "");
        String errorCode = body.getOrDefault("error_code", "PAYMENT_FAILED");
        return ResponseEntity.ok(paymentService.markPaymentFailed(orderId, errorCode));
    }

    @PostMapping("/{id}/refund")
    public ResponseEntity<?> refund(@PathVariable String id) {
        return ResponseEntity.ok(paymentService.refund(id, "User requested refund"));
    }

    @PostMapping("/{id}/partial-refund")
    public ResponseEntity<?> partialRefund(@PathVariable String id,
                                            @RequestBody Map<String, Object> body) {
        double amount = body.containsKey("amount") ? ((Number) body.get("amount")).doubleValue() : 0;
        String reason = (String) body.getOrDefault("reason", "");
        return ResponseEntity.ok(paymentService.partialRefund(id, amount, reason));
    }

    @GetMapping("/{id}/invoice")
    public ResponseEntity<?> getInvoice(@PathVariable String id) {
        return paymentRepo.findById(id)
                .map(p -> ResponseEntity.ok((Object) Map.of(
                    "invoiceNumber", p.getInvoiceNumber(),
                    "amount", p.getAmount(), "currency", p.getCurrency(),
                    "method", p.getMethod(), "status", p.getStatus(),
                    "createdAt", p.getCreatedAt() != null ? p.getCreatedAt().toString() : ""
                )))
                .orElse(ResponseEntity.notFound().build());
    }
}

// ─────────────────────────────────────────────────────────
//  #127 Coupon endpoints
// ─────────────────────────────────────────────────────────
@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
class CouponController {
    private final CouponRepository  couponRepo;
    private final PaymentService    paymentService;

    @GetMapping
    public ResponseEntity<?> list() {
        return ResponseEntity.ok(couponRepo.findByActive(true));
    }

    @PostMapping("/validate")
    public ResponseEntity<?> validate(@RequestBody Map<String, Object> body, Authentication auth) {
        String code   = (String) body.get("code");
        double amount = body.containsKey("amount") ? ((Number) body.get("amount")).doubleValue() : 0;
        return ResponseEntity.ok(paymentService.validateCoupon(code, (String) auth.getPrincipal(), amount));
    }

    @PostMapping
    public ResponseEntity<?> createCoupon(@RequestBody Coupon coupon) {
        return ResponseEntity.ok(couponRepo.save(coupon));
    }
}

// ─────────────────────────────────────────────────────────
//  #122 Support ticket endpoints
// ─────────────────────────────────────────────────────────
@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
class SupportController {
    private final SupportTicketRepository ticketRepo;

    @PostMapping("/tickets")
    public ResponseEntity<?> create(@RequestBody SupportTicket ticket, Authentication auth) {
        ticket.setUserId((String) auth.getPrincipal());
        ticket.setStatus("OPEN");
        return ResponseEntity.ok(ticketRepo.save(ticket));
    }

    @GetMapping("/tickets")
    public ResponseEntity<?> myTickets(Authentication auth) {
        return ResponseEntity.ok(ticketRepo.findByUserId((String) auth.getPrincipal()));
    }

    @GetMapping("/faq")
    public ResponseEntity<?> faq() {
        return ResponseEntity.ok(List.of(
            Map.of("q", "How do I book an appointment?", "a", "Go to Find Providers, select a provider, pick a slot, and confirm."),
            Map.of("q", "Can I reschedule?", "a", "Yes, visit My Appointments and click Reschedule up to 24 hours before."),
            Map.of("q", "How do I cancel?", "a", "Open the appointment and click Cancel. Free cancellations 24+ hours before."),
            Map.of("q", "How are refunds processed?", "a", "Refunds are processed within 3-5 business days to your original payment method."),
            Map.of("q", "What is the waitlist?", "a", "Join the waitlist when a slot is full. You'll be notified when a spot opens up.")
        ));
    }
}
