package com.scholarvault.documentmanagementservice.service.impl;

import com.scholarvault.documentmanagementservice.entity.DocumentMetadata;
import com.scholarvault.documentmanagementservice.feignclient.NotificationServiceClient;
import com.scholarvault.documentmanagementservice.feignclient.StudentServiceClient;
import com.scholarvault.documentmanagementservice.repository.DocumentRepository;
import com.scholarvault.documentmanagementservice.service.DocumentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class DocumentServiceImpl implements DocumentService {

    private final DocumentRepository repository;
    private final NotificationServiceClient notificationServiceClient;
    private final StudentServiceClient studentServiceClient;
    private final com.scholarvault.documentmanagementservice.feignclient.AdminServiceClient adminServiceClient;

    private void audit(String user, String action, String role, String target, String details) {
        try {
            adminServiceClient.logAction(com.scholarvault.documentmanagementservice.dto.AuditLogRequest.builder()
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
    public DocumentMetadata uploadDocument(String studentId, String fileType, String title, MultipartFile file,
            String verificationStatus) {
        byte[] fileBytes;
        try {
            fileBytes = file.getBytes();
        } catch (IOException e) {
            throw new RuntimeException("Failed to read uploaded file: " + e.getMessage(), e);
        }

        String contentType = file.getContentType();
        if (contentType == null || contentType.isBlank()) {
            contentType = "application/octet-stream";
        }

        log.info("Storing document '{}' ({} bytes) for student {} in MongoDB",
                file.getOriginalFilename(), fileBytes.length, studentId);

        boolean isVerified = "VERIFIED".equalsIgnoreCase(verificationStatus);

        @SuppressWarnings("null")
        DocumentMetadata metadata = DocumentMetadata.builder()
                .studentId(studentId)
                .documentTitle(title)
                .fileName(file.getOriginalFilename())
                .fileType(fileType)
                .contentType(contentType)
                .fileSize(fileBytes.length)
                .fileData(fileBytes) // stored in MongoDB
                .verificationStatus(verificationStatus != null ? verificationStatus.toUpperCase() : "PENDING")
                .verified(isVerified)
                .uploadedAt(LocalDateTime.now())
                .verifiedAt(isVerified ? LocalDateTime.now() : null)
                .build();

        @SuppressWarnings("null")
        DocumentMetadata saved = java.util.Optional.ofNullable(repository.save(metadata))
                .orElseThrow(() -> new RuntimeException("Failed to save document metadata"));

        audit(studentId, "DOC_UPLOAD", "STUDENT", "DOC_" + saved.getId(), "Title: " + title);

        return saved;
    }

    @SuppressWarnings("null")
    @Override
    public List<DocumentMetadata> getDocumentsByStudent(String studentId) {
        // fileData is @JsonIgnore so will NOT be serialized in the list response
        return repository.findByStudentId(studentId);
    }

    /**
     * Returns the raw file bytes for a document so it can be streamed to the
     * client.
     */
    @SuppressWarnings("null")
    public DocumentMetadata getDocumentById(String docId) {
        return repository.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found: " + docId));
    }

    @SuppressWarnings("null")
    @Override
    public DocumentMetadata verifyDocument(String docId, String status, String reason) {
        DocumentMetadata metadata = repository.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        metadata.setVerificationStatus(status);
        metadata.setVerifiedAt(LocalDateTime.now());
        if ("VERIFIED".equalsIgnoreCase(status)) {
            metadata.setVerified(true);
            metadata.setRejectionReason(null);
        } else if ("REJECTED".equalsIgnoreCase(status)) {
            metadata.setVerified(false);
            metadata.setRejectionReason(reason);
        }

        metadata = java.util.Optional.ofNullable(repository.save(metadata))
                .orElseThrow(() -> new RuntimeException("Failed to save document metadata"));

        // Notify student
        try {
            Object profile = studentServiceClient.getProfile(metadata.getStudentId());
            String email = "student@example.com";
            if (profile instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> profileMap = (Map<String, Object>) profile;
                email = (String) profileMap.get("email");
            }

            notificationServiceClient.sendNotification(
                    email,
                    "Document Verification Update",
                    "Your document '" + metadata.getFileName() + "' status has been updated to: " + status +
                            (reason != null ? ". Reason: " + reason : ""),
                    metadata.getStudentId());
        } catch (Exception e) {
            log.error("Failed to send verification notification: {}", e.getMessage());
        }

        audit("SYSTEM/REGISTRAR", "DOC_VERIFY", "REGISTRAR", "DOC_" + docId,
                "Status: " + status + (reason != null ? ", Reason: " + reason : ""));

        return metadata;
    }

    @Override
    public List<DocumentMetadata> getPendingVerifications() {
        return repository.findByVerificationStatus("PENDING");
    }

    @Override
    public List<DocumentMetadata> getProcessedVerifications() {
        return repository.findByVerificationStatusNot("PENDING");
    }

    @SuppressWarnings("null")
    @Override
    public void deleteDocument(String docId) {
        DocumentMetadata metadata = repository.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        repository.deleteById(docId);
        log.info("Deleted document '{}' (id: {}) from MongoDB", metadata.getFileName(), docId);

        audit(metadata.getStudentId(), "DOC_DELETE", "USER", "DOC_" + docId, "FileName: " + metadata.getFileName());
    }

    public java.util.Map<String, Object> getStudentProfileByUserId(Long userId) {
        return studentServiceClient.getProfileByUserId(userId);
    }

    public java.util.Map<String, Object> getAlumniProfileByUserId(Long userId) {
        return studentServiceClient.getAlumniProfileByUserId(userId);
    }
}
