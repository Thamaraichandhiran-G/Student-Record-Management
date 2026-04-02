package com.scholarvault.transcriptrequestservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "transcript_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TranscriptRequest {
    @Id
    private String id;
    private String requestId; // Unique generated ID
    private String studentId;
    private String requestType; // OFFICIAL_TRANSCRIPT, CERTIFICATE
    private String status; // PENDING, PROCESSING, APPROVED, DISPATCHED
    private String paymentStatus; // PENDING, PAID
    private Double amount;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
