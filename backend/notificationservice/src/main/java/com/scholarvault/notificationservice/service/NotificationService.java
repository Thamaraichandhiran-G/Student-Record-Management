package com.scholarvault.notificationservice.service;

import com.scholarvault.notificationservice.entity.Notification;
import java.util.List;

public interface NotificationService {
    Notification sendEmail(String to, String subject, String message, String userId);

    List<Notification> getUserNotifications(String userId);

    Notification sendOtpEmail(String to, String otp);

    Notification sendResetLink(String to, String link);
}
