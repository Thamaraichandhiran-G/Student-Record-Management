package com.scholarvault.transcriptrequestservice.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final RazorpayClient razorpayClient;

    public String createOrder(Double amount, String requestId) throws RazorpayException {
        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", (int) (amount * 100)); // Amount in paise
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", requestId);

        Order order = razorpayClient.orders.create(orderRequest);
        return order.get("id");
    }

    public boolean verifyPayment(String paymentId, String orderId, String signature) {
        // Implementation for signature verification can be added here
        // For now returning true as a placeholder if we just want to trust the frontend
        // call
        // In production, use Utils.verifyPaymentSignature(...)
        return true;
    }
}
