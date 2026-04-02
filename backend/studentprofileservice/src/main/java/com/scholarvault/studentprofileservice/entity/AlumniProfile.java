package com.scholarvault.studentprofileservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
import java.util.Map;

@Document(collection = "alumni_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class AlumniProfile {
    @Id
    private String id;

    @Indexed(unique = true)
    private String studentId; // Roll number e.g. 717823CSD139

    @Indexed(unique = true, sparse = true)
    private Long userId; // Linked MySQL User ID

    private String name;
    private String email; // Personal email (gmail etc.)
    private String phone;
    private String address;
    private String dateOfBirth;
    private String enrollmentDate;

    private String programme;
    private String department;
    private String batch;
    private String section;
    private String tutor;
    private String currentYear; // Always "ALUMNI"
    private String cgpa;
    private String status; // Always "ALUMNI"

    // Approval tracking
    private String approvedAt;
    private Boolean isApproved;

    // Photo stored directly in MongoDB (binary)
    @JsonIgnore
    private byte[] photoData;
    private String photoContentType;

    // ID Card stored directly in MongoDB (binary)
    @JsonIgnore
    private byte[] idCardData;
    private String idCardContentType;

    private List<AcademicRecord> academicHistory;
    private Map<String, Object> personalDetails;
}
