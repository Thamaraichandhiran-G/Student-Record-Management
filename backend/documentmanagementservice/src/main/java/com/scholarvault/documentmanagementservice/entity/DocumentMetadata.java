package com.scholarvault.documentmanagementservice.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentMetadata {
    @Id
    private String id;

    private String studentId;
    private String documentTitle; // e.g. "1 sem mark sheet"
    private String fileName;
    private String fileType; // BIRTH_CERTIFICATE, TRANSCRIPT, etc.
    private String contentType; // MIME type: application/pdf, image/jpeg, etc.
    private long fileSize; // bytes
    private String verificationStatus; // PENDING, VERIFIED, REJECTED
    private boolean verified;
    private String rejectionReason; // Feedback from registrar if rejected
    private String uploadedBy;
    private LocalDateTime uploadedAt;
    private LocalDateTime verifiedAt; // Date/Time when the document was processed

    /**
     * The raw file bytes stored directly in MongoDB.
     * 
     * @JsonIgnore so it is NOT returned in list/metadata API responses.
     *             Use the dedicated GET /documents/{docId}/download endpoint to
     *             retrieve.
     */
    @JsonIgnore
    private byte[] fileData;
}
