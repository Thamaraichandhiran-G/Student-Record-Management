package com.scholarvault.adminservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "retention_policies")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RetentionPolicy {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String dataType; // e.g., "STUDENT_RECORDS", "AUDIT_LOGS"

    @Column(nullable = false)
    private Integer retentionPeriodDays;

    @Column(nullable = false)
    private String description;

    @UpdateTimestamp
    private LocalDateTime lastUpdated;
}
