package com.scholarvault.adminservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "batches")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Batch {
    @Id
    private String id;
    private String name; // e.g., Batch 2024
    private String yearRange; // e.g., 2020-2024
    private Boolean isActive;
    private String departmentId;
}
