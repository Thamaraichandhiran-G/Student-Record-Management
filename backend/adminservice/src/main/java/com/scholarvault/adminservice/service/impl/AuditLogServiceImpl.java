package com.scholarvault.adminservice.service.impl;

import com.scholarvault.adminservice.entity.AuditLog;
import com.scholarvault.adminservice.repository.AuditLogRepository;
import com.scholarvault.adminservice.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository repository;

    @Override
    public void logAction(String action, String user, String role, String target, String ip, String details) {
        AuditLog log = AuditLog.builder()
                .action(action)
                .user(user)
                .role(role)
                .target(target)
                .ip(ip)
                .details(details)
                .timestamp(LocalDateTime.now())
                .build();
        repository.save(log);
    }

    @Override
    public List<AuditLog> getAllLogs() {
        return repository.findAll();
    }

    @Override
    public Page<AuditLog> getLogs(Pageable pageable) {
        return repository.findAll(pageable);
    }

    @Override
    public Page<AuditLog> searchLogs(String keyword, Pageable pageable) {
        return repository.searchLogs(keyword, pageable);
    }
}
