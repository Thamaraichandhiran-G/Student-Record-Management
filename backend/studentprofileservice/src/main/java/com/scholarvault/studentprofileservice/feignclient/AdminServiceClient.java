package com.scholarvault.studentprofileservice.feignclient;

import com.scholarvault.studentprofileservice.dto.AuditLogRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "admin-service")
public interface AdminServiceClient {
    @PostMapping("/admin/audit/log")
    void logAction(@RequestBody AuditLogRequest request);
}
