package com.scholarvault.adminservice.service;

import com.scholarvault.adminservice.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface AuditLogService {
    void logAction(String action, String user, String role, String target, String ip, String details);

    List<AuditLog> getAllLogs();

    Page<AuditLog> getLogs(Pageable pageable);

    Page<AuditLog> searchLogs(String keyword, Pageable pageable);
}
