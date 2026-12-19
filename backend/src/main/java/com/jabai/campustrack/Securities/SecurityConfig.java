package com.jabai.campustrack.Securities;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.AuthorizeHttpRequestsConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * <p>NOTE: DO NOT VIOLATE LAYERS STRUCTURE.</p>
 *
 * <h1>JADE</h1>
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    private final String[] PUBLIC_PATHS = {"/api/health", "/api/auth/register", "/api/auth/login", "/error"};
    private final String[] DEV_OPEN_PATHS = {
            "/api/assets/**",
            "/api/buildings/**",
            "/api/incidents/**",
            "/api/incident-status-histories/**",
            "/api/maintenance-records/**",
            "/api/nfc-tags/**",
            "/api/notifications/**",
            "/api/rooms/**",
            "/api/worker-specialties/**",
            "/api/pdf-parser/**",
    };
    private final String[] ALLOWED_METHODS = {"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"};

    private final String[] allowedOrigins;
    private final JwtFilter jwtFilter;
    private final RateLimitFilter rateLimitFilter;
    private final boolean devOpen;

    public SecurityConfig(
            @Value("${spring.application.security.dev-open}") boolean devOpen,
            @Value("${spring.application.cors.allowed-origins}") String[] allowedOrigins,
            JwtFilter jwtFilter,
            RateLimitFilter rateLimitFilter
    ) {
        this.devOpen = devOpen;
        this.allowedOrigins = allowedOrigins;
        this.jwtFilter = jwtFilter;
        this.rateLimitFilter = rateLimitFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UrlBasedCorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(allowedOrigins));
        configuration.setAllowedMethods(List.of(ALLOWED_METHODS));
        configuration.setAllowedHeaders(List.of("*"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public FilterRegistrationBean<RateLimitFilter> rateLimitFilterRegistration(RateLimitFilter rateLimitFilter) {
        FilterRegistrationBean<RateLimitFilter> registration = new FilterRegistrationBean<>(rateLimitFilter);
        // The limiter runs inside the security chain; keep Boot from also invoking it from the servlet container.
        registration.setEnabled(false);
        return registration;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http.csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .authorizeHttpRequests(this::authorizedHttpRequests)
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(rateLimitFilter, JwtFilter.class);

        return http.build();
    }

    private void authorizedHttpRequests(AuthorizeHttpRequestsConfigurer<HttpSecurity>.AuthorizationManagerRequestMatcherRegistry auth) {
        auth.requestMatchers(PUBLIC_PATHS).permitAll();

        if (devOpen)
            auth.requestMatchers(DEV_OPEN_PATHS).permitAll();

        auth.anyRequest().authenticated();
    }
}
