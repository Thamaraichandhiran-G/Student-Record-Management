package com.scholarvault.notificationservice.service.impl;

import com.scholarvault.notificationservice.entity.Notification;
import com.scholarvault.notificationservice.repository.NotificationRepository;
import com.scholarvault.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository repository;
    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String mailFrom;

    @Override
    public Notification sendEmail(String to, String subject, String message, String userId) {
        Notification notification = Notification.builder()
                .userId(userId)
                .type("EMAIL")
                .subject(subject)
                .message(message)
                .createdAt(LocalDateTime.now())
                .build();

        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo(to);
            mailMessage.setSubject(subject);
            mailMessage.setText(message);
            mailMessage.setFrom(mailFrom);

            mailSender.send(mailMessage);
            notification.setStatus("SENT");
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            notification.setStatus("FAILED");
            repository.save(notification); // Save failure log
            throw new RuntimeException("Failed to send email to " + to, e);
        }

        return repository.save(notification);
    }

    @Override
    public List<Notification> getUserNotifications(String userId) {
        return repository.findByUserId(userId);
    }

    @Override
    public Notification sendOtpEmail(String to, String otp) {
        String subject = "Your ScholarVault OTP";
        String message = "Your OTP is: " + otp
                + "\nThis OTP is valid for 5 minutes.\nDo not share this code with anyone.";
        return sendEmail(to, subject, message, null);
    }

    @Override
    public Notification sendResetLink(String to, String link) {
        String subject = "ScholarVault Password Reset";
        String message = "Please click the following link to reset your password:\n" + link
                + "\nThis link is valid for 30 minutes.\nIf you did not request this, please ignore this email.";
        return sendEmail(to, subject, message, null);
    }
}
