package com.scholarvault.documentmanagementservice.service;

import com.scholarvault.documentmanagementservice.entity.DocumentMetadata;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface DocumentService {
    default DocumentMetadata uploadDocument(String studentId, String fileType, String title, MultipartFile file) {
        return uploadDocument(studentId, fileType, title, file, "PENDING");
    }

    DocumentMetadata uploadDocument(String studentId, String fileType, String title, MultipartFile file,
            String verificationStatus);

    List<DocumentMetadata> getDocumentsByStudent(String studentId);

    DocumentMetadata verifyDocument(String docId, String status, String reason);

    List<DocumentMetadata> getPendingVerifications();

    List<DocumentMetadata> getProcessedVerifications();

    void deleteDocument(String docId);
}
