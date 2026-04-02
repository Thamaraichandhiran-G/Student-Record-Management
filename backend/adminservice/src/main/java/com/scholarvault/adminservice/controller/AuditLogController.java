package com.scholarvault.adminservice.controller;

import com.scholarvault.adminservice.entity.AuditLog;
import com.scholarvault.adminservice.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/audit")
@RequiredArgsConstructor
@Tag(name = "Audit Log", description = "System Audit Logging Operations")
public class AuditLogController {

    private final AuditLogService service;

    @GetMapping("/logs")
    @Operation(summary = "Get paginated audit logs", description = "Retrieve a paginated list of system audit logs.")
    public ResponseEntity<Page<AuditLog>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "timestamp") String sortBy,
            @RequestParam(required = false) String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).descending());
        if (search != null && !search.isEmpty()) {
            return ResponseEntity.ok(service.searchLogs(search, pageable));
        }
        return ResponseEntity.ok(service.getLogs(pageable));
    }

    @PostMapping("/log")
    @Operation(summary = "Log a system action", description = "Record a system action in the audit log via a structured request object.")
    public ResponseEntity<Void> logAction(@RequestBody com.scholarvault.adminservice.dto.AuditLogRequest request) {
        service.logAction(
                request.getAction(),
                request.getUser(),
                request.getRole(),
                request.getTarget(),
                request.getIp(),
                request.getDetails());
        return ResponseEntity.ok().build();
    }
}
