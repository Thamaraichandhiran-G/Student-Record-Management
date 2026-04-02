package com.scholarvault.documentmanagementservice.controller;

import com.scholarvault.documentmanagementservice.entity.DocumentMetadata;
import com.scholarvault.documentmanagementservice.service.DocumentService;
import com.scholarvault.documentmanagementservice.service.impl.DocumentServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.StandardProtectionPolicy;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

import java.util.List;

@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
@Tag(name = "Document", description = "Document Management and Storage Operations")
public class DocumentController {

    private final DocumentService service;

    @PostMapping("/upload")
    @Operation(summary = "Upload a document", description = "Upload a student document (PDF, image, etc.) and store it in MongoDB.")
    public ResponseEntity<DocumentMetadata> uploadDocument(
            @RequestParam String studentId,
            @RequestParam String fileType,
            @RequestParam(required = false) String title,
            @RequestParam(required = false, defaultValue = "PENDING") String verificationStatus,
            @RequestParam MultipartFile file) {
        return ResponseEntity.ok(service.uploadDocument(studentId, fileType, title, file, verificationStatus));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get documents by student ID", description = "Retrieve metadata for all documents uploaded by a specific student (file content excluded).")
    public ResponseEntity<List<DocumentMetadata>> getDocuments(@PathVariable String studentId) {
        return ResponseEntity.ok(service.getDocumentsByStudent(studentId));
    }

    @GetMapping("/{docId}/download")
    @Operation(summary = "Download a document", description = "Stream the raw file bytes for a document stored in MongoDB. Students can only download their own docs (password protected).")
    public ResponseEntity<byte[]> downloadDocument(
            @PathVariable String docId,
            @RequestHeader(value = "userRole", required = false) String role,
            @RequestHeader(value = "userId", required = false) String userId) {

        DocumentServiceImpl impl = (DocumentServiceImpl) service;
        DocumentMetadata doc = impl.getDocumentById(docId);

        // Security Check: Students and Alumni can only download their own documents
        if ("ROLE_STUDENT".equals(role) || "ROLE_ALUMNI".equals(role)) {
            try {
                String studentRollNo = null;
                // Try student profile first
                try {
                    java.util.Map<String, Object> profile = impl.getStudentProfileByUserId(Long.parseLong(userId));
                    studentRollNo = (String) profile.get("studentId");
                } catch (Exception e1) {
                    // Not found in student_profiles, try alumni_profiles
                    try {
                        java.util.Map<String, Object> alumniProfile = impl
                                .getAlumniProfileByUserId(Long.parseLong(userId));
                        studentRollNo = (String) alumniProfile.get("studentId");
                    } catch (Exception e2) {
                        // Both lookups failed
                    }
                }
                if (studentRollNo == null || !studentRollNo.equals(doc.getStudentId())) {
                    throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                            "Access denied: You can only download your own documents");
                }
            } catch (ResponseStatusException rse) {
                throw rse;
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Access denied: Could not verify document ownership");
            }
        }

        byte[] data = doc.getFileData();
        if (data == null || data.length == 0) {
            return ResponseEntity.notFound().build();
        }

        String contentType = doc.getContentType() != null ? doc.getContentType() : "application/octet-stream";
        String fileName = doc.getFileName() != null ? doc.getFileName() : "document";

        // Apply Password Protection if it's a Student or Alumni and file is a PDF
        if (("ROLE_STUDENT".equals(role) || "ROLE_ALUMNI".equals(role))
                && "application/pdf".equalsIgnoreCase(contentType)) {
            try {
                data = protectPdf(data, doc.getStudentId());
                fileName = "protected_" + fileName;
            } catch (Exception e) {
                return ResponseEntity.internalServerError().build();
            }
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, contentType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                .body(data);
    }

    private byte[] protectPdf(byte[] data, String password) throws IOException {
        try (PDDocument document = PDDocument.load(data)) {
            AccessPermission ap = new AccessPermission();
            StandardProtectionPolicy spp = new StandardProtectionPolicy(
                    password, password, ap);
            spp.setEncryptionKeyLength(128);
            spp.setPermissions(ap);
            document.protect(spp);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
        }
    }

    @PutMapping("/{docId}/verify")
    @Operation(summary = "Verify a document", description = "Update the verification status of a student document.")
    public ResponseEntity<DocumentMetadata> verifyDocument(
            @PathVariable String docId,
            @RequestParam String status,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(service.verifyDocument(docId, status, reason));
    }

    @GetMapping("/pending")
    @Operation(summary = "Get pending verifications", description = "Retrieve all documents awaiting verification.")
    public ResponseEntity<List<DocumentMetadata>> getPendingVerifications() {
        return ResponseEntity.ok(service.getPendingVerifications());
    }

    @GetMapping("/processed")
    @Operation(summary = "Get processed verifications", description = "Retrieve all documents that have been verified or rejected.")
    public ResponseEntity<List<DocumentMetadata>> getProcessedVerifications() {
        return ResponseEntity.ok(service.getProcessedVerifications());
    }

    @DeleteMapping("/{docId}")
    @Operation(summary = "Delete a document", description = "Permanently remove a document from MongoDB.")
    public ResponseEntity<Void> deleteDocument(@PathVariable String docId) {
        service.deleteDocument(docId);
        return ResponseEntity.ok().build();
    }
}
