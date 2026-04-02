package com.scholarvault.authservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Column(name = "account_status", nullable = false)
    private String accountStatus; // ACTIVE, PENDING, SUSPENDED

    @Column(name = "user_type", nullable = false)
    private String userType; // STUDENT, ALUMNI

    @Column(name = "is_approved", nullable = false)
    @Builder.Default
    private Boolean isApproved = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "otp_hashed")
    private String otpHashed;

    @Column(name = "otp_attempts")
    @Builder.Default
    private Integer otpAttempts = 0;

    @Column(name = "last_otp_request_time")
    private LocalDateTime lastOtpRequestTime;

    @Column(name = "otp_expiry")
    private LocalDateTime otpExpiry;

    @Column(name = "section_id")
    private Integer sectionId;

    @Column(name = "roll_no")
    private String rollNo;

    @Column(name = "department")
    private String department;

    @Column(name = "batch")
    private String batch;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
