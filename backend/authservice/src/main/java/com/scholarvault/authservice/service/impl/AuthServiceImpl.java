package com.scholarvault.authservice.service.impl;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Objects;

import com.scholarvault.authservice.dto.*;
import com.scholarvault.authservice.entity.Role;
import com.scholarvault.authservice.entity.User;
import com.scholarvault.authservice.feignclient.NotificationServiceClient;
import com.scholarvault.authservice.repository.RoleRepository;
import com.scholarvault.authservice.repository.UserRepository;
import com.scholarvault.authservice.service.AuthService;
import com.scholarvault.authservice.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository repository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;
    private final NotificationServiceClient notificationServiceClient;
    private final com.scholarvault.authservice.feignclient.AdminServiceClient adminServiceClient;

    private void audit(String user, String action, String role, String target, String details) {
        try {
            adminServiceClient.logAction(AuditLogRequest.builder()
                    .user(user)
                    .action(action)
                    .role(role)
                    .target(target)
                    .details(details)
                    .ip("0.0.0.0") // Placeholder as auth-service might be behind gateway
                    .build());
        } catch (Exception e) {
            log.error("Audit logging failed: {}", e.getMessage());
        }
    }

    @Value("${app.frontend-base-url}")
    private String frontendBaseUrl;

    @Value("${app.college-email-domain:@kce.ac.in}")
    private String collegeEmailDomain;

    @SuppressWarnings("null")
    @Override
    public AuthResponse register(RegisterRequest request) {
        Role role = roleRepository.findByName(request.getRole().toUpperCase())
                .orElseThrow(() -> new RuntimeException("Role not found"));

        var user = User.builder()
                .username(request.getName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .accountStatus("ACTIVE")
                .userType("STUDENT")
                .isApproved(true)
                .build();
        @SuppressWarnings("null")
        User savedUser = repository.save(user);
        Objects.requireNonNull(savedUser);

        var userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPasswordHash())
                .roles(user.getRole().getName())
                .build();

        java.util.Map<String, Object> extraClaims = new java.util.HashMap<>();
        extraClaims.put("role", "ROLE_" + user.getRole().getName().toUpperCase());
        extraClaims.put("name", user.getUsername());
        extraClaims.put("userId", user.getId());
        extraClaims.put("userType", user.getUserType());
        extraClaims.put("rollNo", user.getRollNo());
        var jwtToken = jwtUtils.generateToken(extraClaims, userDetails);

        audit(user.getEmail(), "REGISTER", user.getRole().getName(), "USER_" + user.getId(),
                "User registered as " + user.getUserType());

        return AuthResponse.builder()
                .token(jwtToken)
                .userId(user.getId())
                .name(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .accountStatus(user.getAccountStatus())
                .userType(user.getUserType())
                .rollNo(user.getRollNo())
                .department(user.getDepartment())
                .batch(user.getBatch())
                .build();
    }

    @Override
    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));
        var user = repository.findByEmail(request.getEmail())
                .orElseThrow();

        // Check account status
        if ("PENDING".equals(user.getAccountStatus())) {
            throw new RuntimeException("Account is pending approval. Please wait for admin verification.");
        }
        if ("SUSPENDED".equals(user.getAccountStatus())) {
            throw new RuntimeException("Account has been suspended. Please contact administrator.");
        }

        var userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPasswordHash())
                .roles(user.getRole().getName())
                .build();

        java.util.Map<String, Object> extraClaims = new java.util.HashMap<>();
        extraClaims.put("role", "ROLE_" + user.getRole().getName().toUpperCase());
        extraClaims.put("name", user.getUsername());
        extraClaims.put("userId", user.getId());
        extraClaims.put("userType", user.getUserType());
        extraClaims.put("rollNo", user.getRollNo());
        var jwtToken = jwtUtils.generateToken(extraClaims, userDetails);

        audit(user.getEmail(), "LOGIN", user.getRole().getName(), "SELF", "User logged in successfully");

        return AuthResponse.builder()
                .token(jwtToken)
                .userId(user.getId())
                .name(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .accountStatus(user.getAccountStatus())
                .userType(user.getUserType())
                .rollNo(user.getRollNo())
                .department(user.getDepartment())
                .batch(user.getBatch())
                .build();
    }

    @Override
    public boolean isCollegeEmail(String email) {
        return email != null && email.toLowerCase().endsWith(collegeEmailDomain);
    }

    @SuppressWarnings("null")
    @Override
    public AuthResponse registerAlumni(AlumniRegistrationRequest request) {
        // Alumni can now register with any email address (personal or college)

        // Check if email already exists
        if (repository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        // Get alumni role
        Role alumniRole = roleRepository.findByName("ALUMNI")
                .orElseThrow(() -> new RuntimeException("Alumni role not found"));

        var user = User.builder()
                .username(request.getName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(alumniRole)
                .accountStatus("PENDING")
                .userType("ALUMNI")
                .rollNo(request.getRollNo())
                .department(request.getDepartment())
                .batch(request.getBatch())
                .isApproved(false)
                .build();

        @SuppressWarnings("null")
        User savedUser = repository.save(user);
        Objects.requireNonNull(savedUser);

        audit(savedUser.getEmail(), "ALUMNI_REGISTER", savedUser.getRole().getName(), "USER_" + savedUser.getId(),
                "Alumni registration request submitted");

        // Return response without token since account is pending
        return AuthResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .accountStatus(user.getAccountStatus())
                .userType(user.getUserType())
                .build();
    }

    @Override
    public List<UserResponse> getPendingAlumni() {
        return repository.findByAccountStatusAndUserType("PENDING", "ALUMNI").stream()
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    public void approveAlumni(Long userId) {
        User user = Objects.requireNonNull(repository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found")));

        if (!"ALUMNI".equals(user.getUserType())) {
            throw new RuntimeException("User is not an alumni");
        }

        user.setAccountStatus("ACTIVE");
        user.setIsApproved(true);
        java.util.Optional.ofNullable(repository.save(user))
                .orElseThrow(() -> new RuntimeException("Failed to update user status"));

        audit("SYSTEM/REGISTRAR", "ALUMNI_APPROVE", "REGISTRAR", "USER_" + userId,
                "Alumni account approved: " + user.getEmail());
    }

    @Override
    public void rejectAlumni(Long userId) {
        User user = Objects.requireNonNull(repository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found")));

        if (!"ALUMNI".equals(user.getUserType())) {
            throw new RuntimeException("User is not an alumni");
        }

        repository.delete(user);
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return repository.findAll().stream()
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .accountStatus(user.getAccountStatus())
                .userType(user.getUserType())
                .isApproved(user.getIsApproved())
                .rollNo(user.getRollNo())
                .department(user.getDepartment())
                .batch(user.getBatch())
                .build();
    }

    @Override
    public void updateUserStatus(Long userId, String status) {
        User user = Objects.requireNonNull(repository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found")));
        user.setAccountStatus(status);
        java.util.Optional.ofNullable(repository.save(user))
                .orElseThrow(() -> new RuntimeException("Failed to update user status"));

        audit("SYSTEM/ADMIN", "USER_STATUS_UPDATE", "ADMIN", "USER_" + userId, "Status updated to: " + status);

        // Notify user about status update
        try {
            notificationServiceClient.sendNotification(
                    user.getEmail(),
                    "Account Status Updated",
                    "Your account status has been updated to: " + status,
                    user.getId().toString());
        } catch (Exception e) {
            log.error("Failed to send status update notification to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void forgotPassword(String email) {
        User user = repository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Rate limiting: 1 request per minute
        if (user.getLastOtpRequestTime() != null &&
                user.getLastOtpRequestTime().isAfter(java.time.LocalDateTime.now().minusMinutes(1))) {
            throw new RuntimeException("Please wait before requesting a new reset link.");
        }

        // Generate Secure Token (UUID)
        String token = java.util.UUID.randomUUID().toString();

        // Store Token (plain for reliability in reset-password flow)
        user.setOtpHashed(token);
        user.setOtpExpiry(java.time.LocalDateTime.now().plusMinutes(30)); // 30 mins expiry
        user.setOtpAttempts(0);
        user.setLastOtpRequestTime(java.time.LocalDateTime.now());
        Objects.requireNonNull(repository.save(user));

        log.debug("Generated reset token for email: {}", email);

        // Send Reset Link with URL encoded email
        String encodedEmail = URLEncoder.encode(email, StandardCharsets.UTF_8);
        String link = frontendBaseUrl + "/reset-password?token=" + token + "&email=" + encodedEmail;

        try {
            notificationServiceClient.sendResetLink(email, link);
        } catch (Exception e) {
            throw new RuntimeException("Failed to send reset email.");
        }
    }

    public String verifyOtp(String email, String otp) {
        throw new RuntimeException("This method is deprecated. Please use the password reset link.");
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void resetPassword(String email, String token, String newPassword) {
        User user = repository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getOtpHashed() == null) {
            throw new RuntimeException("No reset request found.");
        }

        if (user.getOtpExpiry().isBefore(java.time.LocalDateTime.now())) {
            log.debug("Token expired for email: {}. Expiry was: {}", email, user.getOtpExpiry());
            throw new RuntimeException("Reset link has expired.");
        }

        if (!token.equals(user.getOtpHashed())) {
            log.debug("Token mismatch for email: {}", email);
            throw new RuntimeException("Validation failed: Invalid reset token.");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setOtpHashed(null);
        user.setOtpExpiry(null);
        user.setOtpAttempts(0);

        Objects.requireNonNull(repository.save(user));

        try {
            notificationServiceClient.sendNotification(
                    email,
                    "Password Reset Successful",
                    "Your password has been successfully reset.",
                    user.getId().toString());
        } catch (Exception e) {
            log.error("Failed to send password reset confirmation to {}: {}", email, e.getMessage());
        }
    }

    @Override
    public void updateUser(Long userId, RegisterRequest request) {
        User user = Objects.requireNonNull(repository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found")));

        if (request.getName() != null)
            user.setUsername(request.getName());
        if (request.getEmail() != null)
            user.setEmail(request.getEmail());
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        if (request.getRole() != null) {
            Role role = roleRepository.findByName(request.getRole().toUpperCase())
                    .orElseThrow(() -> new RuntimeException("Role not found"));
            user.setRole(role);
        }
        java.util.Optional.ofNullable(repository.save(user))
                .orElseThrow(() -> new RuntimeException("Failed to update user"));
    }

    @SuppressWarnings("null")
    @Override
    public void deleteUser(Long userId) {
        repository.deleteById(userId);
    }

    @Override
    public java.util.Map<String, Long> getUserStats() {
        java.util.Map<String, Long> stats = new java.util.HashMap<>();
        stats.put("totalNodes", repository.count());
        stats.put("registrars", repository.countByRoleName("REGISTRAR"));
        stats.put("students", repository.countByRoleNameAndUserType("STUDENT", "STUDENT"));
        stats.put("alumni", repository.countByUserType("ALUMNI"));
        stats.put("admins", repository.countByRoleName("ADMIN"));
        return stats;
    }

    @Override
    public List<String> getRoles() {
        return roleRepository.findAll().stream()
                .map(Role::getName)
                .collect(java.util.stream.Collectors.toList());
    }
}
