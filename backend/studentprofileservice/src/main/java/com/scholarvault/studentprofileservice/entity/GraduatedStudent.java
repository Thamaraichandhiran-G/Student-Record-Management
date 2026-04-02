package com.scholarvault.studentprofileservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
import java.util.Map;

@Document(collection = "graduated_students")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class GraduatedStudent {
    @Id
    private String id;

    @Indexed(unique = true)
    private String studentId;

    private Long userId;
    private String name;
    private String email;
    private String phone;
    private String address;
    private String dateOfBirth;
    private String enrollmentDate;
    private String programme;
    private String department;
    private String section;
    private String tutor;
    private String currentYear;
    private String cgpa;
    private String status;

    private List<AcademicRecord> academicHistory;
    private Map<String, Object> personalDetails;
}
