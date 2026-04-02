package com.scholarvault.studentprofileservice.service;

import com.scholarvault.studentprofileservice.entity.StudentProfile;
import java.util.List;

public interface StudentProfileService {
    StudentProfile createProfile(StudentProfile profile);

    StudentProfile getProfileByStudentId(String studentId);

    StudentProfile getProfileByUserId(Long userId);

    StudentProfile getProfileByEmail(String email);

    List<StudentProfile> searchProfiles(String name);

    StudentProfile updateProfile(String studentId, StudentProfile updatedProfile);

    List<StudentProfile> getAllProfiles();

    List<StudentProfile> bulkCreateProfiles(List<StudentProfile> profiles);

    void deleteProfile(String studentId);

    void deleteProfileByUserId(Long userId);

    java.util.Map<String, Object> getDemographicStats();

    StudentProfile uploadPhoto(String studentId, org.springframework.web.multipart.MultipartFile file);
}
