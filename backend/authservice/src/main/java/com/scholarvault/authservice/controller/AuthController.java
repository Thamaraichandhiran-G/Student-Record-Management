package com.scholarvault.authservice.controller;

import com.scholarvault.authservice.dto.AlumniRegistrationRequest;
import com.scholarvault.authservice.dto.AuthRequest;
import com.scholarvault.authservice.dto.AuthResponse;
import com.scholarvault.authservice.dto.RegisterRequest;
import com.scholarvault.authservice.dto.UserResponse;
import com.scholarvault.authservice.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Auth", description = "User Authentication and Registration Operations")
public class AuthController {

    private final AuthService service;

    @PostMapping("/register")
    @Operation(summary = "Register a new user", description = "Create a new user account (Student, Registrar, or Admin).")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(service.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "User login", description = "Authenticate a user and return a JWT token.")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        return ResponseEntity.ok(service.login(request));
    }

    @PostMapping("/register-alumni")
    @Operation(summary = "Register as alumni", description = "Submit a registration request for an alumni account, subject to approval.")
    public ResponseEntity<AuthResponse> registerAlumni(@RequestBody AlumniRegistrationRequest request) {
        return ResponseEntity.ok(service.registerAlumni(request));
    }

    @GetMapping("/pending-alumni")
    @Operation(summary = "Get pending alumni registrations", description = "Retrieve a list of alumni registration requests awaiting approval.")
    public ResponseEntity<List<UserResponse>> getPendingAlumni() {
        return ResponseEntity.ok(service.getPendingAlumni());
    }

    @PostMapping("/approve-alumni/{userId}")
    @Operation(summary = "Approve alumni account", description = "Approve a pending alumni registration request.")
    public ResponseEntity<String> approveAlumni(@PathVariable Long userId) {
        service.approveAlumni(userId);
        return ResponseEntity.ok("Alumni account approved successfully");
    }

    @PostMapping("/reject-alumni/{userId}")
    @Operation(summary = "Reject alumni account", description = "Reject a pending alumni registration request.")
    public ResponseEntity<String> rejectAlumni(@PathVariable Long userId) {
        service.rejectAlumni(userId);
        return ResponseEntity.ok("Alumni account rejected");
    }

    @GetMapping("/users")
    @Operation(summary = "Get all users", description = "Retrieve a list of all registered users.")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(service.getAllUsers());
    }

    @PutMapping("/users/{userId}/status")
    @Operation(summary = "Update user status", description = "Enable or disable a user account.")
    public ResponseEntity<Void> updateUserStatus(
            @PathVariable Long userId,
            @RequestParam String status) {
        service.updateUserStatus(userId, status);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Forgot password", description = "Trigger a password reset link to be sent to the user's email.")
    public ResponseEntity<String> forgotPassword(@RequestParam String email) {
        service.forgotPassword(email);
        return ResponseEntity.ok("Password reset link sent to your email");
    }

    @PostMapping("/verify-otp")
    @Operation(summary = "Verify OTP", description = "Verify the OTP sent for password reset (Deprecated).")
    public ResponseEntity<AuthResponse> verifyOtp(@RequestParam String email, @RequestParam String otp) {
        // Deprecated or can be removed. Keeping for compilation if needed
        return ResponseEntity.badRequest().build();
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password", description = "Reset a user's password using a valid reset token.")
    public ResponseEntity<String> resetPassword(
            @RequestBody com.scholarvault.authservice.dto.ResetPasswordRequest request) {
        service.resetPassword(request.getEmail(), request.getToken(), request.getNewPassword());
        return ResponseEntity.ok("Password reset successfully");
    }

    @PutMapping("/users/{userId}")
    @Operation(summary = "Update user details", description = "Update the profile information of an existing user.")
    public ResponseEntity<Void> updateUser(@PathVariable Long userId, @RequestBody RegisterRequest request) {
        service.updateUser(userId, request);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/users/{userId}")
    @Operation(summary = "Delete user", description = "Permanously remove a user account from the system.")
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        service.deleteUser(userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/stats")
    @Operation(summary = "Get user statistics", description = "Retrieve statistical counts of users by role.")
    public ResponseEntity<java.util.Map<String, Long>> getStats() {
        return ResponseEntity.ok(service.getUserStats());
    }

    @GetMapping("/roles")
    @Operation(summary = "Get all roles", description = "Retrieve a list of all available user roles.")
    public ResponseEntity<List<String>> getRoles() {
        return ResponseEntity.ok(service.getRoles());
    }
}
