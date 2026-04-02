package com.scholarvault.studentprofileservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Document(collection = "student_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class StudentProfile {
    @Id
    private String id;

    @Indexed(unique = true)
    private String studentId;

    @Indexed(unique = true, sparse = true)
    private Long userId; // Linked MySQL User ID

    private String name;
    @Indexed(unique = true)
    private String email;
    private String phone;
    private String address;
    private String dateOfBirth;
    private String enrollmentDate;

    private String programme; // B.E., B.TECH, etc.
    private String department;
    private String batch; // e.g., 2023-2027
    private String semester; // e.g., 1, 2, 3...
    private String section;
    private String tutor;
    private String currentYear;
    private String cgpa;
    private String status; // ACTIVE, ALUMNI

    // --- Photo stored directly in MongoDB (binary) ---
    @JsonIgnore
    private byte[] photoData;
    private String photoContentType; // e.g., "image/jpeg"

    // --- ID Card stored directly in MongoDB (binary) ---
    @JsonIgnore
    private byte[] idCardData;
    private String idCardContentType; // e.g., "image/png"

    private List<AcademicRecord> academicHistory;
    private Map<String, Object> personalDetails;
}
