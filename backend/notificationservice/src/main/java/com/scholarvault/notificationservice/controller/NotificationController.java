package com.scholarvault.notificationservice.controller;

import com.scholarvault.notificationservice.entity.Notification;
import com.scholarvault.notificationservice.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
@Tag(name = "Notification", description = "System Notification Operations")
public class NotificationController {

    private final NotificationService service;

    @PostMapping("/send")
    @Operation(summary = "Send an email notification", description = "Send a general email notification to a specified recipient.")
    public ResponseEntity<Notification> sendNotification(
            @RequestParam String to,
            @RequestParam String subject,
            @RequestParam String message,
            @RequestParam(required = false) String userId) {
        return ResponseEntity.ok(service.sendEmail(to, subject, message, userId));
    }

    @PostMapping("/send-otp")
    @Operation(summary = "Send OTP email", description = "Send a one-time password (OTP) to the user's email for authentication.")
    public ResponseEntity<Notification> sendOtp(
            @RequestParam String to,
            @RequestParam String otp) {
        return ResponseEntity.ok(service.sendOtpEmail(to, otp));
    }

    @PostMapping("/send-reset-link")
    @Operation(summary = "Send password reset link", description = "Send a secure password reset link to the user's email.")
    public ResponseEntity<Notification> sendResetLink(
            @RequestParam String to,
            @RequestParam String link) {
        return ResponseEntity.ok(service.sendResetLink(to, link));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get notifications for a user", description = "Retrieve a list of all historical notifications sent to a specific user.")
    public ResponseEntity<List<Notification>> getNotifications(@PathVariable String userId) {
        return ResponseEntity.ok(service.getUserNotifications(userId));
    }
}
