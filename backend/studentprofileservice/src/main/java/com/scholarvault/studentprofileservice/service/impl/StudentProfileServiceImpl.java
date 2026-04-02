package com.scholarvault.studentprofileservice.service.impl;

import com.scholarvault.studentprofileservice.entity.StudentProfile;
import com.scholarvault.studentprofileservice.repository.StudentProfileRepository;
import com.scholarvault.studentprofileservice.service.MongoFileStorageService;
import com.scholarvault.studentprofileservice.service.StudentProfileService;
import com.scholarvault.studentprofileservice.utils.StudentNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentProfileServiceImpl implements StudentProfileService {

    private final StudentProfileRepository repository;
    private final com.scholarvault.studentprofileservice.feignclient.AuthServiceClient authClient;
    private final MongoFileStorageService mongoFileStorageService;
    private final com.scholarvault.studentprofileservice.feignclient.AdminServiceClient adminServiceClient;

    private void audit(String user, String action, String role, String target, String details) {
        try {
            adminServiceClient.logAction(com.scholarvault.studentprofileservice.dto.AuditLogRequest.builder()
                    .user(user)
                    .action(action)
                    .role(role)
                    .target(target)
                    .details(details)
                    .ip("0.0.0.0")
                    .build());
        } catch (Exception e) {
            // Log locally but don't fail the primary transaction
            System.err.println("Audit logging failed: " + e.getMessage());
        }
    }

    @Override
    public StudentProfile createProfile(StudentProfile profile) {
        // 0. Check if studentId already exists in MongoDB
        if (repository.findByStudentId(profile.getStudentId()).isPresent()) {
            throw new RuntimeException("Student with Roll No " + profile.getStudentId() + " already exists.");
        }

        // 1. Create User in Auth Service
        try {
            String password = profile.getStudentId(); // Default password is Roll No
            if (profile.getPersonalDetails() != null && profile.getPersonalDetails().containsKey("password")) {
                password = profile.getPersonalDetails().get("password").toString();
            }

            var registerRequest = com.scholarvault.studentprofileservice.dto.RegisterRequest.builder()
                    .name(profile.getName())
                    .email(profile.getEmail())
                    .password(password)
                    .role("STUDENT")
                    .build();

            var authResponse = authClient.register(registerRequest);
            profile.setUserId(authResponse.getUserId());
        } catch (Exception e) {
            String errorMsg = e.getMessage();
            if (errorMsg != null && errorMsg.contains("Email already registered")) {
                throw new RuntimeException("Email " + profile.getEmail() + " is already registered.");
            }
            throw new RuntimeException("Authentication Service Error: " + errorMsg);
        }

        // 2. Remove plain text password from profile before saving to MongoDB
        if (profile.getPersonalDetails() != null) {
            profile.getPersonalDetails().remove("password");
        }

        @SuppressWarnings("null")
        StudentProfile savedProfile = repository.save(profile);

        audit("SYSTEM/REGISTRAR", "PROFILE_CREATE", "REGISTRAR", "STUDENT_" + profile.getStudentId(),
                "Profile created for: " + profile.getName());

        return savedProfile;
    }

    @Override
    public StudentProfile getProfileByStudentId(String studentId) {
        return repository.findByStudentId(studentId)
                .orElseThrow(() -> new StudentNotFoundException("Student profile not found with ID: " + studentId));
    }

    @Override
    public StudentProfile getProfileByUserId(Long userId) {
        return repository.findByUserId(userId)
                .orElseThrow(() -> new StudentNotFoundException("Student profile not found for User ID: " + userId));
    }

    @Override
    public StudentProfile getProfileByEmail(String email) {
        List<StudentProfile> profiles = repository.findByEmail(email);
        if (profiles.isEmpty()) {
            throw new StudentNotFoundException("Student profile not found for Email: " + email);
        }
        return profiles.get(0);
    }

    @Override
    public List<StudentProfile> searchProfiles(String name) {
        return repository.findByNameContainingIgnoreCase(name);
    }

    @Override
    public StudentProfile updateProfile(String studentId, StudentProfile updatedProfile) {
        StudentProfile existing = getProfileByStudentId(studentId);
        existing.setName(updatedProfile.getName());
        existing.setPhone(updatedProfile.getPhone());
        existing.setAddress(updatedProfile.getAddress());
        existing.setProgramme(updatedProfile.getProgramme());
        existing.setDepartment(updatedProfile.getDepartment());
        existing.setBatch(updatedProfile.getBatch());
        existing.setSemester(updatedProfile.getSemester());
        existing.setSection(updatedProfile.getSection());
        existing.setTutor(updatedProfile.getTutor());
        existing.setCgpa(updatedProfile.getCgpa());
        existing.setDateOfBirth(updatedProfile.getDateOfBirth());
        existing.setCurrentYear(updatedProfile.getCurrentYear());
        existing.setStatus(updatedProfile.getStatus());
        existing.setAcademicHistory(updatedProfile.getAcademicHistory());
        existing.setPersonalDetails(updatedProfile.getPersonalDetails());

        // Security: Ensure password is never stored or updated in MongoDB profile
        if (existing.getPersonalDetails() != null) {
            existing.getPersonalDetails().remove("password");
        }

        StudentProfile saved = java.util.Optional.ofNullable(repository.save(existing))
                .orElseThrow(() -> new RuntimeException("Failed to update student profile"));

        audit("SYSTEM/USER", "PROFILE_UPDATE", "USER", "STUDENT_" + studentId, "Profile details modified");

        return saved;
    }

    @Override
    public List<StudentProfile> getAllProfiles() {
        return repository.findAll();
    }

    @Override
    public List<StudentProfile> bulkCreateProfiles(List<StudentProfile> profiles) {
        return profiles.stream().map(this::createProfile).toList();
    }

    @Override
    public void deleteProfile(String studentId) {
        StudentProfile profile = getProfileByStudentId(studentId);

        // Delete from Auth Service (MySQL)
        if (profile.getUserId() != null) {
            try {
                authClient.deleteUser(profile.getUserId());
            } catch (Exception e) {
                System.err.println("Failed to delete user from Auth Service: " + e.getMessage());
            }
        }

        // Delete from MongoDB
        repository.delete(profile);

        audit("SYSTEM/REGISTRAR", "PROFILE_DELETE", "REGISTRAR", "STUDENT_" + studentId,
                "Permanent deletion of profile: " + profile.getName());
    }

    @Override
    public void deleteProfileByUserId(Long userId) {
        repository.findByUserId(userId).ifPresent(profile -> {
            repository.delete(profile);
            audit("SYSTEM/REGISTRAR", "PROFILE_DELETE", "REGISTRAR", "STUDENT_USER_" + userId,
                    "Permanent deletion of profile for user ID: " + userId);
        });
    }

    @Override
    public java.util.Map<String, Object> getDemographicStats() {
        List<StudentProfile> all = repository.findAll();
        java.util.Map<String, Object> stats = new java.util.HashMap<>();

        java.util.Map<String, Long> byDept = all.stream()
                .filter(p -> p.getDepartment() != null)
                .collect(java.util.stream.Collectors.groupingBy(StudentProfile::getDepartment,
                        java.util.stream.Collectors.counting()));

        java.util.Map<String, Long> byYear = all.stream()
                .filter(p -> p.getCurrentYear() != null)
                .collect(java.util.stream.Collectors.groupingBy(StudentProfile::getCurrentYear,
                        java.util.stream.Collectors.counting()));

        stats.put("byDepartment", byDept);
        stats.put("byYear", byYear);
        stats.put("totalEnrollment", all.size());

        return stats;
    }

    @Override
    public StudentProfile uploadPhoto(String studentId, MultipartFile file) {
        StudentProfile profile = repository.findByStudentId(studentId)
                .orElseGet(() -> StudentProfile.builder().studentId(studentId).status("ACTIVE").build());

        profile.setPhotoData(mongoFileStorageService.readBytes(file));
        profile.setPhotoContentType(mongoFileStorageService.getContentType(file));

        return repository.save(profile);
    }

    // ---- Binary data getters for streaming back to client ----

    public byte[] getPhotoData(String studentId) {
        return getProfileByStudentId(studentId).getPhotoData();
    }

    public String getPhotoContentType(String studentId) {
        String ct = getProfileByStudentId(studentId).getPhotoContentType();
        return ct != null ? ct : "image/jpeg";
    }
}
