package com.jabai.campustrack.Securities;

import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Clock;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private static final long WINDOW_MILLIS = 60_000;
    private static final String LOGIN_PATH = "/api/auth/login";
    private static final String REGISTER_PATH = "/api/auth/register";
    private static final String TOO_MANY_REQUESTS_MESSAGE = "Too many requests. Please try again later.";

    private final int loginRequestsPerMinute;
    private final int registerRequestsPerMinute;
    private final ObjectMapper objectMapper;
    private final Clock clock;
    private final Map<String, Window> loginWindows = new ConcurrentHashMap<>();
    private final Map<String, Window> registerWindows = new ConcurrentHashMap<>();
    private final AtomicLong lastCleanupMillis = new AtomicLong();

    @Autowired
    public RateLimitFilter(
            @Value("${spring.application.security.rate-limit.login-requests-per-minute}") int loginRequestsPerMinute,
            @Value("${spring.application.security.rate-limit.register-requests-per-minute}") int registerRequestsPerMinute,
            ObjectMapper objectMapper
    ) {
        this(loginRequestsPerMinute, registerRequestsPerMinute, objectMapper, Clock.systemUTC());
    }

    RateLimitFilter(int loginRequestsPerMinute, int registerRequestsPerMinute, ObjectMapper objectMapper, Clock clock) {
        this.loginRequestsPerMinute = loginRequestsPerMinute;
        this.registerRequestsPerMinute = registerRequestsPerMinute;
        this.objectMapper = objectMapper;
        this.clock = clock;
        lastCleanupMillis.set(clock.millis());
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        long now = clock.millis();
        String clientIp = request.getRemoteAddr();

        if (isPostTo(request, LOGIN_PATH) && !tryAcquire(loginWindows, clientIp, loginRequestsPerMinute, now)) {
            reject(response, now);
            return;
        }

        if (isPostTo(request, REGISTER_PATH) && !tryAcquire(registerWindows, clientIp, registerRequestsPerMinute, now)) {
            reject(response, now);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean tryAcquire(Map<String, Window> windows, String clientIp, int limit, long now) {
        cleanupIfDue(now);

        long windowStart = Math.floorDiv(now, WINDOW_MILLIS) * WINDOW_MILLIS;
        AtomicBoolean allowed = new AtomicBoolean();

        windows.compute(clientIp, (key, current) -> {
            if (current == null || current.windowStart != windowStart) {
                allowed.set(true);
                return new Window(windowStart, 1);
            }

            if (current.count >= limit)
                return current;

            allowed.set(true);
            return new Window(windowStart, current.count + 1);
        });

        return allowed.get();
    }

    private void cleanupIfDue(long now) {
        long lastCleanup = lastCleanupMillis.get();

        if (now - lastCleanup < WINDOW_MILLIS || !lastCleanupMillis.compareAndSet(lastCleanup, now))
            return;

        long staleBefore = now - WINDOW_MILLIS;
        loginWindows.values().removeIf(window -> window.windowStart < staleBefore);
        registerWindows.values().removeIf(window -> window.windowStart < staleBefore);
    }

    private void reject(HttpServletResponse response, long now) throws IOException {
        long windowStart = Math.floorDiv(now, WINDOW_MILLIS) * WINDOW_MILLIS;
        long retryAfterSeconds = Math.max(1, (windowStart + WINDOW_MILLIS - now + 999) / 1000);

        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfterSeconds));
        objectMapper.writeValue(response.getWriter(), Map.of("message", TOO_MANY_REQUESTS_MESSAGE));
    }

    private boolean isPostTo(HttpServletRequest request, String path) {
        return "POST".equals(request.getMethod()) && path.equals(request.getRequestURI());
    }

    private static final class Window {
        private final long windowStart;
        private final int count;

        private Window(long windowStart, int count) {
            this.windowStart = windowStart;
            this.count = count;
        }
    }
}
