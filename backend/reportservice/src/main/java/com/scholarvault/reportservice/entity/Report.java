package com.scholarvault.reportservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Report {
    @Id
    private String id;
    private String studentId;
    private String reportType; // TRANSCRIPT, ENROLLMENT_STATISTICS
    private String status; // GENERATED, FAILED
    private String pdfUrl; // Placeholder for file location
    private LocalDateTime generatedAt;
}
