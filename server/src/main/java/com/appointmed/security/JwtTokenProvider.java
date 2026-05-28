package com.appointmed.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

/**
 * JWT token provider — issues and validates HS512-signed JWTs.
 *
 * Token types:
 *  • Access token  — short-lived (15 min default), carries userId + email + role
 *  • Refresh token — long-lived (7 days default), carries only userId + type=refresh
 *
 * Configuration keys in application.properties:
 *  app.jwt.secret                   — signing secret (min 32 chars)
 *  app.jwt.expiration-ms            — access token TTL in ms  (default: 900000 = 15 min)
 *  app.jwt.refresh-expiration-ms    — refresh token TTL in ms (default: 604800000 = 7 days)
 */
@Component
@Slf4j
public class JwtTokenProvider {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms:900000}")
    private long accessExpirationMs;

    @Value("${app.jwt.refresh-expiration-ms:604800000}")
    private long refreshExpirationMs;

    // ─────────────────────────────────────────────
    //  Token generation
    // ─────────────────────────────────────────────

    public String generateAccessToken(String userId, String email, String role) {
        return Jwts.builder()
                .subject(userId)
                .claim("email", email)
                .claim("role",  role)
                .claim("type",  "access")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + accessExpirationMs))
                .signWith(signingKey(), Jwts.SIG.HS512)
                .compact();
    }

    public String generateRefreshToken(String userId) {
        return Jwts.builder()
                .subject(userId)
                .claim("type", "refresh")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + refreshExpirationMs))
                .signWith(signingKey(), Jwts.SIG.HS512)
                .compact();
    }

    // ─────────────────────────────────────────────
    //  Token validation
    // ─────────────────────────────────────────────

    public boolean validateToken(String token) {
        try {
            Claims claims = parseClaims(token);
            // Reject refresh tokens being used as access tokens
            String type = claims.get("type", String.class);
            if ("refresh".equals(type)) {
                log.warn("[JWT] Refresh token presented where access token expected");
                return false;
            }
            return true;
        } catch (ExpiredJwtException e) {
            log.debug("[JWT] Token expired: {}", e.getMessage());
        } catch (UnsupportedJwtException e) {
            log.warn("[JWT] Unsupported JWT: {}", e.getMessage());
        } catch (MalformedJwtException e) {
            log.warn("[JWT] Malformed JWT: {}", e.getMessage());
        } catch (SecurityException e) {
            log.warn("[JWT] Invalid signature: {}", e.getMessage());
        } catch (IllegalArgumentException e) {
            log.warn("[JWT] Empty or null token");
        }
        return false;
    }

    public boolean validateRefreshToken(String token) {
        try {
            Claims claims = parseClaims(token);
            return "refresh".equals(claims.get("type", String.class));
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    // ─────────────────────────────────────────────
    //  Claims extraction
    // ─────────────────────────────────────────────

    public String getUserIdFromToken(String token) {
        return parseClaims(token).getSubject();
    }

    public String getEmailFromToken(String token) {
        return parseClaims(token).get("email", String.class);
    }

    public String getRoleFromToken(String token) {
        return parseClaims(token).get("role", String.class);
    }

    public Date getExpirationFromToken(String token) {
        return parseClaims(token).getExpiration();
    }

    // ─────────────────────────────────────────────
    //  Internals
    // ─────────────────────────────────────────────

    private SecretKey signingKey() {
        // Ensure the secret is long enough for HS512 (64 bytes minimum)
        byte[] keyBytes = jwtSecret.getBytes();
        if (keyBytes.length < 64) {
            // Pad to 64 bytes
            byte[] padded = new byte[64];
            System.arraycopy(keyBytes, 0, padded, 0, Math.min(keyBytes.length, 64));
            return Keys.hmacShaKeyFor(padded);
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
