package com.scholarvault.documentmanagementservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "notification-service")
public interface NotificationServiceClient {
    @PostMapping("/notifications/send")
    void sendNotification(
            @RequestParam String to,
            @RequestParam String subject,
            @RequestParam String message,
            @RequestParam String userId);
}
