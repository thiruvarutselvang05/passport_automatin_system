package com.appointmed.security.oauth2;

import com.appointmed.model.User;
import com.appointmed.repository.*;
import com.appointmed.security.JwtTokenProvider;
import jakarta.servlet.http.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;

    @Value("${app.oauth2.redirect-uri}")
    private String redirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest req,
                                        HttpServletResponse res,
                                        Authentication auth) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) auth.getPrincipal();

        String email      = oAuth2User.getAttribute("email");
        String name       = oAuth2User.getAttribute("name");
        String providerId = oAuth2User.getAttribute("sub") != null
                ? oAuth2User.getAttribute("sub")
                : oAuth2User.getAttribute("id");
        String providerName = auth.getAuthorities().toString().contains("facebook") ? "facebook" : "google";

        // Upsert user
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            String[] parts = (name != null ? name : "User").split(" ", 2);
            return userRepository.save(User.builder()
                    .email(email)
                    .firstName(parts[0])
                    .lastName(parts.length > 1 ? parts[1] : "")
                    .role("USER")
                    .status("ACTIVE")
                    .emailVerified(true)
                    .provider(providerName)
                    .providerId(providerId)
                    .referralCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .build());
        });

        String accessToken  = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());
        user.setRefreshToken(refreshToken);
        userRepository.save(user);

        String target = UriComponentsBuilder.fromUriString(redirectUri)
                .queryParam("token", accessToken)
                .queryParam("refreshToken", refreshToken)
                .build().toUriString();

        getRedirectStrategy().sendRedirect(req, res, target);
    }
}
