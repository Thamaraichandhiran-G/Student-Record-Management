package com.scholarvault.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String accountStatus;
    private String userType;
    private Boolean isApproved;
    private String rollNo;
    private String department;
    private String batch;
}
