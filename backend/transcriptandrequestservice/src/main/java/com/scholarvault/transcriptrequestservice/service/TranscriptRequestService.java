package com.scholarvault.transcriptrequestservice.service;

import com.scholarvault.transcriptrequestservice.entity.TranscriptRequest;
import java.util.List;

public interface TranscriptRequestService {
    TranscriptRequest createRequest(TranscriptRequest request);

    List<TranscriptRequest> getRequestsByStudent(String studentId);

    List<TranscriptRequest> getAllRequests();

    TranscriptRequest updateStatus(String requestId, String status);

    TranscriptRequest updatePayment(String requestId, String paymentStatus);

    String createPaymentOrder(String requestId) throws Exception;
}
