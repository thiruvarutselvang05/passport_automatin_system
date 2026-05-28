package com.appointmed.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class UserResponse {
    private String id;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private String photo;
    private String role;
    private String status;
    private boolean emailVerified;
    private boolean twoFactorEnabled;
    private int loyaltyPoints;
    private int healthScore;
    private String referralCode;
    private LocalDateTime createdAt;
}
