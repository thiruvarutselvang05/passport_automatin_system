package com.appointmed.service;

import com.appointmed.model.*;
import com.appointmed.repository.*;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

/**
 * PaymentService — Razorpay integration (#51) + full payment lifecycle.
 *
 * Flow:
 *  1. Frontend calls POST /api/payments/razorpay/order  → server creates Razorpay order, returns {orderId, amount, currency, keyId}
 *  2. Frontend opens Razorpay checkout modal with the order details
 *  3. After user pays, Razorpay returns {razorpay_order_id, razorpay_payment_id, razorpay_signature}
 *  4. Frontend calls POST /api/payments/razorpay/verify → server verifies HMAC-SHA256 signature
 *  5. On success: appointment is confirmed, invoice created, notification sent
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository     paymentRepo;
    private final AppointmentRepository appointmentRepo;
    private final UserRepository        userRepo;
    private final CouponRepository      couponRepo;
    private final NotificationService   notificationService;
    private final EmailService          emailService;

    @Value("${razorpay.key-id:rzp_test_placeholder}")
    private String razorpayKeyId;

    @Value("${razorpay.key-secret:placeholder_secret}")
    private String razorpayKeySecret;

    // ─────────────────────────────────────────────────────────
    //  #51 — STEP 1: Create Razorpay order
    // ─────────────────────────────────────────────────────────

    /**
     * Creates a Razorpay order and persists a PENDING Payment record.
     * Returns enough data for the frontend to open the Razorpay checkout modal.
     */
    public Map<String, Object> createRazorpayOrder(String userId, Map<String, Object> body) {
        String appointmentId = (String) body.get("appointmentId");
        double amount        = body.containsKey("amount")
                ? ((Number) body.get("amount")).doubleValue() : 0;
        String currency      = (String) body.getOrDefault("currency", "INR");
        String method        = (String) body.getOrDefault("method", "card");
        String receipt       = "rcpt_" + System.currentTimeMillis();

        // Save a PENDING payment record first
        Payment payment = paymentRepo.findByAppointmentId(appointmentId)
                .orElse(Payment.builder()
                        .appointmentId(appointmentId)
                        .userId(userId)
                        .build());
        payment.setAmount(amount);
        payment.setCurrency(currency);
        payment.setMethod(method);
        payment.setStatus("PENDING");
        payment.setInvoiceNumber("INV-" + System.currentTimeMillis());
        payment = paymentRepo.save(payment);

        // If keys are placeholder → return mock order for development
        if (isUnconfigured()) {
            String mockOrderId = "order_mock_" + System.currentTimeMillis();
            payment.setRazorpayOrderId(mockOrderId);
            paymentRepo.save(payment);
            log.warn("[Razorpay] Keys not configured — returning mock order. Set razorpay.key-id and razorpay.key-secret in application.properties");
            return Map.of(
                "orderId",   mockOrderId,
                "amount",    (long)(amount * 100),
                "currency",  currency,
                "keyId",     razorpayKeyId,
                "paymentId", payment.getId(),
                "mock",      true
            );
        }

        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            JSONObject options = new JSONObject();
            options.put("amount",   (long)(amount * 100)); // paise
            options.put("currency", currency.toUpperCase());
            options.put("receipt",  receipt);
            options.put("notes",    new JSONObject().put("appointmentId", appointmentId).put("userId", userId));

            Order order = client.orders.create(options);
            String razorpayOrderId = order.get("id");

            payment.setRazorpayOrderId(razorpayOrderId);
            paymentRepo.save(payment);

            log.info("[Razorpay] Order created: {} for appointmentId={} amount=₹{}", razorpayOrderId, appointmentId, amount);

            return Map.of(
                "orderId",   razorpayOrderId,
                "amount",    (long)(amount * 100),
                "currency",  currency.toUpperCase(),
                "keyId",     razorpayKeyId,
                "paymentId", payment.getId()
            );

        } catch (RazorpayException e) {
            log.error("[Razorpay] Failed to create order: {}", e.getMessage());
            throw new RuntimeException("Payment gateway error. Please try again.");
        }
    }

    // ─────────────────────────────────────────────────────────
    //  #51 — STEP 2: Verify payment after checkout
    // ─────────────────────────────────────────────────────────

    /**
     * Verifies the HMAC-SHA256 signature from Razorpay.
     * Marks the payment SUCCESS and confirms the appointment.
     *
     * Signature is computed as:
     *   HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, key_secret)
     */
    public Payment verifyAndCapturePayment(String userId, Map<String, String> body) {
        String razorpayOrderId   = body.get("razorpay_order_id");
        String razorpayPaymentId = body.get("razorpay_payment_id");
        String razorpaySignature = body.get("razorpay_signature");
        String paymentRecordId   = body.get("paymentId"); // our internal ID

        if (razorpayOrderId == null || razorpayPaymentId == null || razorpaySignature == null)
            throw new IllegalArgumentException("Missing Razorpay verification fields.");

        // ── Verify signature ──────────────────────────────────
        if (!isUnconfigured()) {
            String expectedSignature = hmacSha256(razorpayOrderId + "|" + razorpayPaymentId, razorpayKeySecret);
            if (!expectedSignature.equals(razorpaySignature)) {
                log.warn("[Razorpay] Signature mismatch! orderId={} paymentId={}", razorpayOrderId, razorpayPaymentId);
                throw new SecurityException("Payment signature verification failed.");
            }
        } else {
            log.warn("[Razorpay] Mock mode — skipping signature verification.");
        }

        // ── Update payment record ────────────────────────────
        Payment payment;
        if (paymentRecordId != null && !paymentRecordId.isBlank()) {
            payment = paymentRepo.findById(paymentRecordId)
                    .orElseGet(() -> paymentRepo.findByRazorpayOrderId(razorpayOrderId)
                            .orElseThrow(() -> new IllegalArgumentException("Payment record not found.")));
        } else {
            payment = paymentRepo.findByRazorpayOrderId(razorpayOrderId)
                    .orElseThrow(() -> new IllegalArgumentException("Payment record not found."));
        }

        payment.setRazorpayPaymentId(razorpayPaymentId);
        payment.setRazorpaySignature(razorpaySignature);
        payment.setStatus("SUCCESS");
        final Payment savedPayment = paymentRepo.save(payment);

        // ── Post-payment actions ─────────────────────────────
        String appointmentId = payment.getAppointmentId();
        Appointment apt = appointmentRepo.findById(appointmentId).orElse(null);
        if (apt != null) {
            apt.setPaymentStatus("PAID");
            apt.setStatus("CONFIRMED");
            appointmentRepo.save(apt);
        }

        // Email receipt
        userRepo.findById(userId).ifPresent(u ->
            emailService.sendPaymentReceiptEmail(
                u.getEmail(), u.getFirstName(),
                savedPayment.getInvoiceNumber(),
                savedPayment.getAmount(),
                savedPayment.getMethod())
        );

        notificationService.create(userId, "PAYMENT", "Payment Successful 💳",
                String.format("₹%.2f paid via Razorpay. Invoice: %s",
                        savedPayment.getAmount(), savedPayment.getInvoiceNumber()),
                appointmentId);

        log.info("[Razorpay] Payment verified: {} orderId={}", razorpayPaymentId, razorpayOrderId);
        return savedPayment;
    }

    // ─────────────────────────────────────────────────────────
    //  #51 — Payment failed webhook / client notification
    // ─────────────────────────────────────────────────────────

    public Payment markPaymentFailed(String razorpayOrderId, String errorCode) {
        Payment payment = paymentRepo.findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() -> new IllegalArgumentException("Payment record not found."));
        payment.setStatus("FAILED");
        paymentRepo.save(payment);
        log.warn("[Razorpay] Payment failed: orderId={} error={}", razorpayOrderId, errorCode);
        notificationService.create(payment.getUserId(), "PAYMENT_FAILED",
                "Payment Failed ❌",
                "Your payment of ₹" + String.format("%.2f", payment.getAmount()) +
                " failed. Please retry or choose a different method.",
                payment.getAppointmentId());
        return payment;
    }

    // ─────────────────────────────────────────────────────────
    //  Legacy / direct process (for non-Razorpay methods like loyalty)
    // ─────────────────────────────────────────────────────────

    public Payment processPayment(String userId, Map<String, Object> body) {
        String appointmentId = (String) body.get("appointmentId");
        String method        = (String) body.getOrDefault("method", "loyalty");
        double amount        = body.containsKey("amount") ? ((Number) body.get("amount")).doubleValue() : 0;
        String currency      = (String) body.getOrDefault("currency", "INR");

        Payment payment = paymentRepo.findByAppointmentId(appointmentId)
                .orElse(Payment.builder().appointmentId(appointmentId).userId(userId).build());
        payment.setAmount(amount);
        payment.setCurrency(currency);
        payment.setMethod(method);
        payment.setStatus("SUCCESS");
        payment.setInvoiceNumber("INV-" + System.currentTimeMillis());
        final Payment savedPayment = paymentRepo.save(payment);

        userRepo.findById(userId).ifPresent(u ->
            emailService.sendPaymentReceiptEmail(u.getEmail(), u.getFirstName(),
                    savedPayment.getInvoiceNumber(), amount, method));

        notificationService.create(userId, "PAYMENT", "Payment Successful 💳",
                String.format("₹%.2f paid via %s. Invoice: %s", amount, method, savedPayment.getInvoiceNumber()),
                appointmentId);
        return savedPayment;
    }

    // ─────────────────────────────────────────────────────────
    //  #55/#56 Refunds
    // ─────────────────────────────────────────────────────────

    public Payment refund(String paymentId, String reason) {
        Payment pay = paymentRepo.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        // In production: call Razorpay Refund API
        // client.payments.refund(pay.getRazorpayPaymentId(), new JSONObject().put("amount", (long)(pay.getAmount()*100)));
        pay.setRefunded(true);
        pay.setRefundAmount(pay.getAmount());
        pay.setRefundReason(reason);
        pay.setStatus("REFUNDED");
        paymentRepo.save(pay);
        notificationService.create(pay.getUserId(), "REFUND", "Refund Processed ✅",
                String.format("₹%.2f refunded.", pay.getAmount()), pay.getAppointmentId());
        return pay;
    }

    public Payment partialRefund(String paymentId, double amount, String reason) {
        Payment pay = paymentRepo.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        double refund = Math.min(amount, pay.getAmount());
        pay.setRefundAmount(refund);
        pay.setRefundReason(reason);
        pay.setStatus("PARTIAL_REFUND");
        paymentRepo.save(pay);
        notificationService.create(pay.getUserId(), "REFUND", "Partial Refund Processed",
                String.format("₹%.2f refunded.", refund), pay.getAppointmentId());
        return pay;
    }

    // ─────────────────────────────────────────────────────────
    //  #127 Coupon validation
    // ─────────────────────────────────────────────────────────

    public Map<String, Object> validateCoupon(String code, String userId, double amount) {
        Coupon coupon = couponRepo.findByCode(code.toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid coupon code"));
        if (!coupon.isActive())
            throw new IllegalArgumentException("Coupon is expired or inactive");
        if (coupon.getMinOrderAmount() > 0 && amount < coupon.getMinOrderAmount())
            throw new IllegalArgumentException("Minimum order ₹" + coupon.getMinOrderAmount() + " required");
        if (coupon.getMaxUses() > 0 && coupon.getTimesUsed() >= coupon.getMaxUses())
            throw new IllegalArgumentException("Coupon usage limit reached");
        double discount = "PERCENT".equals(coupon.getDiscountType())
                ? amount * coupon.getDiscountValue() / 100 : coupon.getDiscountValue();
        discount = Math.min(discount, amount);
        return Map.of("code", code.toUpperCase(), "discount", discount,
                "discountType", coupon.getDiscountType(), "discountValue", coupon.getDiscountValue());
    }

    // ─────────────────────────────────────────────────────────
    //  #57 / #58 Analytics
    // ─────────────────────────────────────────────────────────

    public Map<String, Object> getBudgetAnalytics(String userId) {
        List<Payment> payments = paymentRepo.findByUserId(userId);
        double total = payments.stream().filter(p -> "SUCCESS".equals(p.getStatus()))
                .mapToDouble(Payment::getAmount).sum();
        Map<String, Double> byMonth = new LinkedHashMap<>();
        payments.stream().filter(p -> "SUCCESS".equals(p.getStatus()) && p.getCreatedAt() != null)
                .forEach(p -> {
                    String month = p.getCreatedAt().getYear() + "-" +
                            String.format("%02d", p.getCreatedAt().getMonthValue());
                    byMonth.merge(month, p.getAmount(), Double::sum);
                });
        return Map.of("totalSpent", total, "monthly", byMonth, "paymentCount", payments.size());
    }

    public List<Map<String, Object>> getSpendBySpecialization(String userId) {
        Map<String, Double> specSpend = new HashMap<>();
        paymentRepo.findByUserId(userId).stream()
                .filter(p -> "SUCCESS".equals(p.getStatus()))
                .forEach(p -> specSpend.merge(
                        p.getSpecialization() != null ? p.getSpecialization() : "General",
                        p.getAmount(), Double::sum));
        return specSpend.entrySet().stream()
                .map(e -> Map.of("specialization", (Object) e.getKey(), "amount", e.getValue()))
                .collect(Collectors.toList());
    }

    public List<Payment> getOutstandingPayments(String userId) {
        return paymentRepo.findByUserId(userId).stream()
                .filter(p -> "PENDING".equals(p.getStatus()) || "FAILED".equals(p.getStatus()))
                .collect(Collectors.toList());
    }

    // ─────────────────────────────────────────────────────────
    //  #135 Currency conversion
    // ─────────────────────────────────────────────────────────

    public Map<String, Object> convertCurrency(double amount, String from, String to) {
        Map<String, Double> rates = Map.of(
            "INR", 1.0, "USD", 0.012, "EUR", 0.011, "GBP", 0.0095,
            "AED", 0.044, "SGD", 0.016, "CAD", 0.016);
        double converted = amount * (rates.getOrDefault(to.toUpperCase(), 1.0)
                / rates.getOrDefault(from.toUpperCase(), 1.0));
        return Map.of("from", from, "to", to, "original", amount,
                "converted", Math.round(converted * 100.0) / 100.0);
    }

    // ─────────────────────────────────────────────────────────
    //  Helpers
    // ─────────────────────────────────────────────────────────

    private boolean isUnconfigured() {
        return razorpayKeyId == null || razorpayKeyId.isBlank()
                || razorpayKeyId.contains("placeholder");
    }

    private String hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) hex.append(String.format("%02x", b));
            return hex.toString();
        } catch (Exception e) {
            throw new RuntimeException("HMAC-SHA256 computation failed", e);
        }
    }
}
