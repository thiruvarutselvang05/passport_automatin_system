package com.appointmed.config;

import com.appointmed.security.JwtAuthFilter;
import com.appointmed.security.oauth2.OAuth2SuccessHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;
import org.springframework.web.multipart.MultipartResolver;
import org.springframework.web.multipart.support.StandardServletMultipartResolver;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter        jwtAuthFilter;
    private final OAuth2SuccessHandler oAuth2SuccessHandler;

    // ── Fully public — no token required ──────────────────────────────
    private static final String[] PUBLIC = {
        "/api/auth/**",
        "/api/providers", "/api/providers/**",
        "/api/calendar/export", "/api/calendar/ical/**",
        "/api/support/faq", "/api/faq",
        "/api/reviews/provider/**",
        "/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html",
        "/manifest.json", "/service-worker.js",
        "/actuator/health",
        "/uploads/**",
        "/ws/**", "/socket.io/**"
    };

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(c -> c.configurationSource(corsConfigurationSource()))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(PUBLIC).permitAll()

                // ── Mandatory spec: GET /api/slots is PUBLIC (no auth) ──────
                .requestMatchers(HttpMethod.GET,  "/api/slots").permitAll()
                .requestMatchers(HttpMethod.GET,  "/api/slots/**").permitAll()
                // Slot module v2 — public browsing
                .requestMatchers(HttpMethod.GET,  "/api/slots/v2").permitAll()
                .requestMatchers(HttpMethod.GET,  "/api/admin/slots/v2/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET,  "/api/admin/appointments/v2/**").hasRole("ADMIN")
                .requestMatchers("/api/providers/slots", "/api/providers/slots/**").hasAnyRole("PROVIDER","ADMIN")
                .requestMatchers("/api/providers/appointments").hasAnyRole("PROVIDER","ADMIN")
                .requestMatchers("/api/appointments/v2/**").authenticated()
                .requestMatchers("/api/appointments/my/v2").authenticated()

                // ── Admin-only routes ───────────────────────────────────────
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // ── Provider-only: create/update/delete slots ───────────────
                .requestMatchers(HttpMethod.POST,   "/api/slots").hasAnyRole("PROVIDER", "ADMIN")
                .requestMatchers(HttpMethod.POST,   "/api/slots/**").hasAnyRole("PROVIDER", "ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/api/slots/**").hasAnyRole("PROVIDER", "ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/slots/**").hasAnyRole("PROVIDER", "ADMIN")
                .requestMatchers("/api/provider/**").hasAnyRole("PROVIDER", "ADMIN")

                // ── Mandatory spec: POST/PUT/DELETE /api/appointments ───────
                //    accessible to any authenticated user (USER, PROVIDER, ADMIN)
                .requestMatchers("/api/appointments/**").authenticated()
                .requestMatchers("/api/user/**").authenticated()

                .anyRequest().authenticated()
            )
            .oauth2Login(oauth -> oauth
                .authorizationEndpoint(e -> e.baseUri("/api/auth/oauth2/authorize"))
                .redirectionEndpoint(e -> e.baseUri("/api/auth/oauth2/callback/*"))
                .successHandler(oAuth2SuccessHandler)
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean public PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }
    @Bean public MultipartResolver multipartResolver() { return new StandardServletMultipartResolver(); }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of(
            "http://localhost:3000", "http://localhost:3001", "https://*.appointmed.com"));
        config.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
