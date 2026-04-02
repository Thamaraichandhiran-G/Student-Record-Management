package com.scholarvault.transcriptrequestservice.controller;

import com.scholarvault.transcriptrequestservice.entity.TranscriptRequest;
import com.scholarvault.transcriptrequestservice.service.TranscriptRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/requests")
@RequiredArgsConstructor
@Tag(name = "Transcript Request", description = "Transcript and Certificate Request Processing")
public class TranscriptRequestController {

    private final TranscriptRequestService service;

    @PostMapping
    @Operation(summary = "Create transcript request", description = "Submit a new request for an official transcript or certificate.")
    public ResponseEntity<TranscriptRequest> createRequest(@RequestBody TranscriptRequest request) {
        return ResponseEntity.ok(service.createRequest(request));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get requests by student ID", description = "Retrieve a list of all transcript and certificate requests submitted by a specific student.")
    public ResponseEntity<List<TranscriptRequest>> getRequests(@PathVariable String studentId) {
        return ResponseEntity.ok(service.getRequestsByStudent(studentId));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all requests", description = "Retrieve a list of all transcript and certificate requests (for registrar/admin).")
    public ResponseEntity<List<TranscriptRequest>> getAllRequests() {
        return ResponseEntity.ok(service.getAllRequests());
    }

    @PutMapping("/{requestId}/status")
    @Operation(summary = "Update request status", description = "Update the processing status of a transcript request (e.g., Pending -> Processing -> Dispatched).")
    public ResponseEntity<TranscriptRequest> updateStatus(
            @PathVariable String requestId,
            @RequestParam String status) {
        return ResponseEntity.ok(service.updateStatus(requestId, status));
    }

    @PutMapping("/{requestId}/payment")
    @Operation(summary = "Update payment status", description = "Update the payment status of a transcript request (e.g., Pending -> Success).")
    public ResponseEntity<TranscriptRequest> updatePayment(
            @PathVariable String requestId,
            @RequestParam String paymentStatus) {
        return ResponseEntity.ok(service.updatePayment(requestId, paymentStatus));
    }

    @PostMapping("/{requestId}/create-payment-order")
    @Operation(summary = "Create Razorpay order", description = "Create a new Razorpay order for a specific transcript request.")
    public ResponseEntity<java.util.Map<String, String>> createPaymentOrder(@PathVariable String requestId)
            throws Exception {
        String orderId = service.createPaymentOrder(requestId);
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("orderId", orderId);
        return ResponseEntity.ok(response);
    }
}
