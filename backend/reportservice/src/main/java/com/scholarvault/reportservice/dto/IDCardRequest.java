package com.scholarvault.reportservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class IDCardRequest {
    private String studentId;
    private String name;
    private String rollNo;
    private String department;
    private String batch;
    private String academicYear;
    private String phoneNumber;
    private String userType; // STUDENT or ALUMNI
    private String photoUrl;
}
