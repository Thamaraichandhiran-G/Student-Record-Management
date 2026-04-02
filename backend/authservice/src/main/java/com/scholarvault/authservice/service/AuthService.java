package com.scholarvault.authservice.service;

import com.scholarvault.authservice.dto.*;
import java.util.List;

public interface AuthService {
        AuthResponse register(RegisterRequest request);

        AuthResponse login(AuthRequest request);

        boolean isCollegeEmail(String email);

        AuthResponse registerAlumni(AlumniRegistrationRequest request);

        List<UserResponse> getPendingAlumni();

        void approveAlumni(Long userId);

        void rejectAlumni(Long userId);

        void updateUserStatus(Long userId, String status);

        void forgotPassword(String email);

        String verifyOtp(String email, String otp);

        void resetPassword(String email, String otp, String newPassword);

        void updateUser(Long userId, RegisterRequest request);

        void deleteUser(Long userId);

        java.util.Map<String, Long> getUserStats();

        List<String> getRoles();

        List<UserResponse> getAllUsers();
}
