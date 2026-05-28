package com.appointmed.model;

import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.*;

@Document(collection = "providers")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Provider {

    @Id private String id;
    private String userId;          // links to User
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String photo;
    private String bio;
    private String specialization;
    private List<String> credentials;
    private String licenseNumber;
    private String clinicName;
    private String address;
    private double latitude;
    private double longitude;

    // Status
    private boolean approved;
    private String status;          // ACTIVE | SUSPENDED | PENDING
    private String subscriptionTier; // BASIC | PRO

    // Stats
    private double rating;
    private int totalRatings;
    private int totalAppointments;
    private double totalRevenue;

    // Availability
    private Map<String, String> workingHours; // e.g. MON -> "09:00-17:00"
    private List<String> blackoutDates;
    private int bufferMinutes;
    private int slotDurationMinutes;

    // Earnings
    private List<Map<String, Object>> serviceMenu; // #26 service menu with pricing
    private double consultationFee;  // default fee
    private double walletBalance;
    private String bankAccountNumber;
    private String bankIfsc;
    private String bankAccountName;

    @CreatedDate  private LocalDateTime createdAt;
    @LastModifiedDate private LocalDateTime updatedAt;
}
