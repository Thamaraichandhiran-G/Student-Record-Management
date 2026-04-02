package com.scholarvault.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AlumniRegistrationRequest {
    // Personal Information
    private String name;
    private String email;
    private String password;
    private String phoneNumber;
    private String dateOfBirth;
    private String address;

    // Academic Details
    private String rollNo;
    private String department;
    private String batch;
    private String programme; // B.E / B.Tech
    private String college;
    private String passoutYear;
    private String course;
}
