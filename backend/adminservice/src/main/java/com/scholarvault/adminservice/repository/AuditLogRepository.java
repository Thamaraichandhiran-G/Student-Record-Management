package com.scholarvault.adminservice.repository;

import com.scholarvault.adminservice.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    long countByActionAndTimestampAfter(String action, java.time.LocalDateTime timestamp);

    @org.springframework.data.jpa.repository.Query("SELECT a FROM AuditLog a WHERE " +
            "LOWER(a.action) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(a.user) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(a.target) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(a.details) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    org.springframework.data.domain.Page<AuditLog> searchLogs(String keyword,
            org.springframework.data.domain.Pageable pageable);
}
