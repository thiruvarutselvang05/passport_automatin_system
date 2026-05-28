package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.*;

@Document(collection = "users")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class User {

    @Id
    private String id;

    @Indexed(unique = true)
    private String email;

    private String password;
    private String firstName;
    private String lastName;
    private String phone;
    private String photo;
    private String bio;
    private String role;           // USER | PROVIDER | ADMIN

    // Auth
    private boolean emailVerified;
    private boolean twoFactorEnabled;
    private String twoFactorSecret;
    private String provider;       // local | google | facebook
    private String providerId;
    private int failedLoginAttempts;
    private LocalDateTime lockedUntil;
    private String refreshToken;

    // Health profile
    private String bloodType;
    private List<String> allergies;
    private List<String> conditions;
    private String emergencyContactName;
    private String emergencyContactPhone;

    // Preferences
    private String language;
    private String timezone;
    private boolean darkMode;
    private Map<String, Boolean> notificationPrefs;
    private Map<String, Object> notificationPreferences; // #70 full pref map

    // Gamification
    private int healthScore;
    private int loyaltyPoints;
    private int appointmentStreak;
    private String referralCode;
    private String referredBy;

    // Status
    private String status;         // ACTIVE | SUSPENDED | DEACTIVATED
    private boolean gdprDeleteRequested;

    @CreatedDate  private LocalDateTime createdAt;
    @LastModifiedDate private LocalDateTime updatedAt;
}
