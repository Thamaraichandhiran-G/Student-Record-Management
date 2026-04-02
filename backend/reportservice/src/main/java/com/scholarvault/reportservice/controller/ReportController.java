package com.scholarvault.reportservice.controller;

import com.scholarvault.reportservice.dto.IDCardRequest;
import com.scholarvault.reportservice.entity.Report;
import com.scholarvault.reportservice.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
@Tag(name = "Report", description = "Report Generation and Retrieval Operations")
public class ReportController {

    private final ReportService service;

    @GetMapping("/transcript/{studentId}")
    @Operation(summary = "Generate transcript", description = "Generate an official academic transcript in PDF format for a specific student.")
    public ResponseEntity<Report> generateTranscript(@PathVariable String studentId) {
        return ResponseEntity.ok(service.generateTranscript(studentId));
    }

    @PostMapping("/id-card")
    @Operation(summary = "Generate digital ID card", description = "Generate a digital ID card for a student based on provided details.")
    public ResponseEntity<Report> generateIDCard(@RequestBody IDCardRequest request) {
        return ResponseEntity.ok(service.generateIDCard(request));
    }

    @PostMapping("/receipt")
    @Operation(summary = "Generate payment receipt", description = "Generate an official payment receipt in PDF format.")
    public ResponseEntity<Report> generateReceipt(
            @RequestBody com.scholarvault.reportservice.dto.ReceiptRequest request) {
        return ResponseEntity.ok(service.generateReceipt(request));
    }

    @GetMapping("/stats/enrollment")
    @Operation(summary = "Get enrollment statistics", description = "Retrieve statistical data on student enrollment trends.")
    public ResponseEntity<java.util.Map<String, Object>> getEnrollmentStats() {
        return ResponseEntity.ok(service.getEnrollmentStats());
    }

    @GetMapping("/stats/graduation")
    @Operation(summary = "Get graduation statistics", description = "Retrieve statistical data on student graduation rates.")
    public ResponseEntity<java.util.Map<String, Object>> getGraduationStats() {
        return ResponseEntity.ok(service.getGraduationStats());
    }

    @GetMapping("/download/{reportId}")
    @Operation(summary = "Download report PDF", description = "Download a specific report (ID card or transcript) in PDF format.")
    public ResponseEntity<byte[]> downloadReport(@PathVariable String reportId) {
        byte[] pdfBytes = service.downloadReport(reportId);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_TYPE, "application/pdf")
                .body(pdfBytes);
    }
}
