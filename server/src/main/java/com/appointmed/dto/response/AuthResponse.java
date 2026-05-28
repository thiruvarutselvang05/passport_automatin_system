package com.appointmed.dto.response;

import lombok.*;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private UserResponse user;

    /** True when login succeeded but email is not yet verified — client must show OTP screen */
    private boolean requiresVerification;

    /** Populated only when requiresVerification=true, so the client knows which email to verify */
    private String pendingEmail;
}
