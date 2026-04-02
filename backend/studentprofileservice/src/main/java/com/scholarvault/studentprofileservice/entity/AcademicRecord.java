package com.scholarvault.studentprofileservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class AcademicRecord {
    private String academicYear;
    private String semester;
    private String examMonthYear; // e.g., DEC 2025
    private String gpa;

    private List<CourseResult> courses;
}
