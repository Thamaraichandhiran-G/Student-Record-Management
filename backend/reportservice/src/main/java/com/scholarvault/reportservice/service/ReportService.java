package com.scholarvault.reportservice.service;

import com.scholarvault.reportservice.dto.IDCardRequest;
import com.scholarvault.reportservice.entity.Report;

public interface ReportService {
    Report generateTranscript(String studentId);

    Report generateIDCard(IDCardRequest request);

    Report generateReceipt(com.scholarvault.reportservice.dto.ReceiptRequest request);

    java.util.Map<String, Object> getEnrollmentStats();

    java.util.Map<String, Object> getGraduationStats();

    byte[] downloadReport(String reportId);
}
