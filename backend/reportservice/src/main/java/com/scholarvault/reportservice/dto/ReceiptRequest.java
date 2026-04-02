package com.scholarvault.reportservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ReceiptRequest {
    private String studentId;
    private String studentName;
    private String requestId;
    private String requestType;
    private String amount;
    private String paymentStatus;
    private String transactionId;
    private String date;
}
