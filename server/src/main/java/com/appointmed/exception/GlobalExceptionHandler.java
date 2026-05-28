package com.appointmed.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.stream.Collectors;

/**
 * Centralised exception → HTTP response mapping.
 *
 * Order matters — Spring picks the MOST specific handler first:
 *  MethodArgumentNotValidException  → 400  (Bean Validation / @Valid failures)
 *  IllegalArgumentException         → 400  (business logic bad input)
 *  IllegalStateException            → 409  (conflict, e.g. already locked)
 *  SecurityException                → 403
 *  NoSuchElementException           → 404
 *  Exception                        → 500  (catch-all; logged)
 *
 * KEY FIX: MethodArgumentNotValidException was previously swallowed by the
 * generic Exception handler (which returned 500). Now it returns 400 with
 * a human-readable message listing every failing field.
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // ── Bean Validation failures (@Valid on @RequestBody) ─────────────────
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidation(MethodArgumentNotValidException ex) {
        // Collect all field errors into one readable string
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
                .collect(Collectors.joining("; "));
        if (message.isBlank()) message = "Validation failed — please check your input.";
        log.warn("[Validation] {}", message);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", message, "status", 400));
    }

    // ── Bad input from business logic ─────────────────────────────────────
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<?> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", ex.getMessage(), "status", 400));
    }

    // ── Conflict (account locked, already verified, etc.) ─────────────────
    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<?> handleConflict(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", ex.getMessage(), "status", 409));
    }

    // ── Access denied ─────────────────────────────────────────────────────
    @ExceptionHandler(SecurityException.class)
    public ResponseEntity<?> handleForbidden(SecurityException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", "Access denied", "status", 403));
    }

    // ── Not found ─────────────────────────────────────────────────────────
    @ExceptionHandler(java.util.NoSuchElementException.class)
    public ResponseEntity<?> handleNotFound(java.util.NoSuchElementException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Resource not found", "status", 404));
    }

    // ── Catch-all (logs full stack trace for debugging) ───────────────────
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGeneral(Exception ex) {
        log.error("[Error] Unhandled {}: {}", ex.getClass().getSimpleName(), ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "An unexpected error occurred. Please try again.", "status", 500));
    }
}
