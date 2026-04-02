package com.scholarvault.transcriptrequestservice.service.impl;

import com.scholarvault.transcriptrequestservice.entity.TranscriptRequest;
import com.scholarvault.transcriptrequestservice.repository.TranscriptRequestRepository;
import com.scholarvault.transcriptrequestservice.service.TranscriptRequestService;
import com.scholarvault.transcriptrequestservice.feignclient.NotificationServiceClient;
import com.scholarvault.transcriptrequestservice.feignclient.StudentServiceClient;
import com.scholarvault.transcriptrequestservice.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TranscriptRequestServiceImpl implements TranscriptRequestService {

    private final TranscriptRequestRepository repository;
    private final NotificationServiceClient notificationServiceClient;
    private final StudentServiceClient studentServiceClient;
    private final com.scholarvault.transcriptrequestservice.feignclient.AdminServiceClient adminServiceClient;

    private void audit(String user, String action, String role, String target, String details) {
        try {
            adminServiceClient.logAction(com.scholarvault.transcriptrequestservice.dto.AuditLogRequest.builder()
                    .user(user)
                    .action(action)
                    .role(role)
                    .target(target)
                    .details(details)
                    .ip("0.0.0.0")
                    .build());
        } catch (Exception e) {
            log.error("Audit logging failed: {}", e.getMessage());
        }
    }

    @Override
    public TranscriptRequest createRequest(TranscriptRequest request) {
        request.setRequestId("REQ-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        request.setStatus("PENDING");
        request.setPaymentStatus("PENDING");
        request.setCreatedAt(LocalDateTime.now());
        request.setUpdatedAt(LocalDateTime.now());

        TranscriptRequest savedRequest = repository.save(request);
        try {
            // Fetch student profile to get email
            Object profile = studentServiceClient.getProfile(request.getStudentId());
            String studentEmail = "student@example.com"; // Default
            if (profile instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> profileMap = (Map<String, Object>) profile;
                studentEmail = (String) profileMap.get("email");
            }

            notificationServiceClient.sendNotification(
                    studentEmail,
                    "Transcript Request Received",
                    "Your transcript request with ID " + savedRequest.getRequestId() + " has been received.",
                    request.getStudentId());
        } catch (Exception e) {
            log.error("Failed to process notification: {}", e.getMessage());
        }

        audit(request.getStudentId(), "TRANSCRIPT_REQ", "STUDENT", "REQ_" + savedRequest.getRequestId(),
                "Type: " + request.getRequestType());

        return savedRequest;
    }

    @Override
    public List<TranscriptRequest> getRequestsByStudent(String studentId) {
        return repository.findByStudentId(studentId);
    }

    @Override
    public List<TranscriptRequest> getAllRequests() {
        return repository.findAll();
    }

    @Override
    public TranscriptRequest updateStatus(String requestId, String status) {
        TranscriptRequest request = repository.findByRequestId(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        request.setStatus(status);
        request.setUpdatedAt(LocalDateTime.now());
        TranscriptRequest saved = repository.save(request);

        // Notify student
        try {
            Object profile = studentServiceClient.getProfile(request.getStudentId());
            String email = "student@example.com";
            if (profile instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> profileMap = (Map<String, Object>) profile;
                email = (String) profileMap.get("email");
            }

            notificationServiceClient.sendNotification(
                    email,
                    "Transcript Request Status Update",
                    "Your transcript request with ID " + requestId + " has been updated to: " + status,
                    request.getStudentId());
        } catch (Exception e) {
            log.error("Failed to send status update notification: {}", e.getMessage());
        }

        audit("SYSTEM/REGISTRAR", "TRANSCRIPT_STATUS", "REGISTRAR", "REQ_" + requestId, "Updated to: " + status);

        return saved;
    }

    @Override
    public TranscriptRequest updatePayment(String requestId, String paymentStatus) {
        TranscriptRequest request = repository.findByRequestId(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        request.setPaymentStatus(paymentStatus);
        request.setUpdatedAt(LocalDateTime.now());
        TranscriptRequest saved = repository.save(request);

        // Notify student
        try {
            Object profile = studentServiceClient.getProfile(request.getStudentId());
            String email = "student@example.com";
            if (profile instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> profileMap = (Map<String, Object>) profile;
                email = (String) profileMap.get("email");
            }

            notificationServiceClient.sendNotification(
                    email,
                    "Transcript Payment Update",
                    "The payment for your transcript request with ID " + requestId + " has been updated to: "
                            + paymentStatus,
                    request.getStudentId());
        } catch (Exception e) {
            log.error("Failed to send payment update notification: {}", e.getMessage());
        }

        audit("SYSTEM/USER", "TRANSCRIPT_PAYMENT", "USER", "REQ_" + requestId, "Payment status: " + paymentStatus);

        return saved;
    }

    private final PaymentService paymentService;

    @Override
    public String createPaymentOrder(String requestId) throws Exception {
        TranscriptRequest request = repository.findByRequestId(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (request.getAmount() == null || request.getAmount() <= 0) {
            throw new RuntimeException("Invalid amount for request: " + requestId);
        }

        return paymentService.createOrder(request.getAmount(), requestId);
    }
}
