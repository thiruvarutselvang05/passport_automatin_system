package com.appointmed.config;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

/** Feature #10 — API rate limiting per IP (in-memory token bucket) */
@Component
@Order(1)
public class RateLimitFilter implements Filter {
    private static final int    AUTH_LIMIT    = 20;
    private static final int    GLOBAL_LIMIT  = 300;
    private static final long   WINDOW_MS     = 60_000;
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest  request  = (HttpServletRequest) req;
        HttpServletResponse response = (HttpServletResponse) res;
        String ip    = getIp(request);
        boolean auth = request.getRequestURI().contains("/api/auth");
        Bucket bucket = buckets.computeIfAbsent(ip + auth, k -> new Bucket(auth ? AUTH_LIMIT : GLOBAL_LIMIT, WINDOW_MS));
        if (!bucket.tryConsume()) {
            response.setStatus(429);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Too many requests\",\"retryAfterMs\":" + bucket.retryAfterMs() + "}");
            return;
        }
        chain.doFilter(req, res);
    }

    private String getIp(HttpServletRequest r) {
        String xff = r.getHeader("X-Forwarded-For");
        return xff != null ? xff.split(",")[0].trim() : r.getRemoteAddr();
    }

    static class Bucket {
        private final int limit; private final long window;
        private final AtomicInteger count = new AtomicInteger(0);
        private volatile long start = Instant.now().toEpochMilli();
        Bucket(int l, long w) { limit = l; window = w; }
        synchronized boolean tryConsume() {
            long now = Instant.now().toEpochMilli();
            if (now - start > window) { count.set(0); start = now; }
            return count.incrementAndGet() <= limit;
        }
        long retryAfterMs() { return window - (Instant.now().toEpochMilli() - start); }
    }
}
