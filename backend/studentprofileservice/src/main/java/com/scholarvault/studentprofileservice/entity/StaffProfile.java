package com.scholarvault.studentprofileservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Map;

@Document(collection = "staff_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StaffProfile {
    @Id
    private String id;

    @Indexed(unique = true)
    private Long userId; // Linked MySQL User ID

    private String name;
    private String email;
    private String phone;
    private String department;
    private String designation; // e.g., REGISTRAR, ADMIN, SUPERVISOR
    private String status; // ACTIVE, INACTIVE

    private Map<String, Object> additionalDetails;
}
