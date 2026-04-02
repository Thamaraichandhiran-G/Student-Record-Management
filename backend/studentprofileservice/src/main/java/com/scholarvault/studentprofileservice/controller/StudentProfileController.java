package com.scholarvault.studentprofileservice.controller;

import com.scholarvault.studentprofileservice.entity.StudentProfile;
import com.scholarvault.studentprofileservice.service.StudentProfileService;
import com.scholarvault.studentprofileservice.service.impl.StudentProfileServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/students")
@RequiredArgsConstructor
@Tag(name = "Student Profile", description = "Student Personal and Academic Record Operations")
public class StudentProfileController {

    private final StudentProfileService service;

    @PostMapping
    @Operation(summary = "Create student profile", description = "Create a new student profile with personal and enrollment details.")
    public ResponseEntity<StudentProfile> createProfile(@RequestBody StudentProfile profile) {
        return ResponseEntity.ok(service.createProfile(profile));
    }

    @PostMapping("/bulk")
    @Operation(summary = "Bulk create student profiles", description = "Create multiple student profiles at once.")
    public ResponseEntity<List<StudentProfile>> createProfiles(@RequestBody List<StudentProfile> profiles) {
        return ResponseEntity.ok(service.bulkCreateProfiles(profiles));
    }

    @GetMapping("/{studentId}")
    @Operation(summary = "Get student profile by ID", description = "Retrieve a comprehensive student profile.")
    public ResponseEntity<StudentProfile> getProfile(@PathVariable String studentId) {
        return ResponseEntity.ok(service.getProfileByStudentId(studentId));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get student profile by User ID", description = "Retrieve a student profile associated with a MySQL User ID.")
    public ResponseEntity<StudentProfile> getProfileByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(service.getProfileByUserId(userId));
    }

    @GetMapping("/me")
    @Operation(summary = "Get self profile", description = "Retrieve the profile of the currently logged-in student.")
    public ResponseEntity<StudentProfile> getMyProfile(@RequestHeader("loggedInUser") String email) {
        return ResponseEntity.ok(service.getProfileByEmail(email));
    }

    @GetMapping("/search")
    @Operation(summary = "Search student profiles", description = "Search for student profiles by name.")
    public ResponseEntity<List<StudentProfile>> searchProfiles(@RequestParam String name) {
        return ResponseEntity.ok(service.searchProfiles(name));
    }

    @PutMapping("/{studentId}")
    @Operation(summary = "Update student profile", description = "Update allowed fields in an existing student profile.")
    public ResponseEntity<StudentProfile> updateProfile(
            @PathVariable String studentId,
            @RequestBody StudentProfile profile) {
        return ResponseEntity.ok(service.updateProfile(studentId, profile));
    }

    @GetMapping
    @Operation(summary = "Get all student profiles", description = "Retrieve a list of all students.")
    public ResponseEntity<List<StudentProfile>> getAllProfiles() {
        return ResponseEntity.ok(service.getAllProfiles());
    }

    @GetMapping("/stats/demographics")
    @Operation(summary = "Get demographic statistics", description = "Retrieve student distribution by department and year.")
    public ResponseEntity<java.util.Map<String, Object>> getDemographicStats() {
        return ResponseEntity.ok(service.getDemographicStats());
    }

    @DeleteMapping("/{studentId}")
    @Operation(summary = "Delete student profile", description = "Remove a student profile from the system.")
    public ResponseEntity<Void> deleteProfile(@PathVariable String studentId) {
        service.deleteProfile(studentId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/user/{userId}")
    @Operation(summary = "Delete student profile by User ID", description = "Remove a student profile using the MySQL User ID.")
    public ResponseEntity<Void> deleteProfileByUserId(@PathVariable Long userId) {
        service.deleteProfileByUserId(userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/{studentId}/upload-photo", consumes = "multipart/form-data")
    @Operation(summary = "Upload Profile Photo", description = "Uploads a photo and stores it directly in MongoDB.")
    public ResponseEntity<StudentProfile> uploadPhoto(
            @PathVariable String studentId,
            @RequestPart("file") MultipartFile file) {
        return ResponseEntity.ok(service.uploadPhoto(studentId, file));
    }

    // ===== MongoDB File Download/View Endpoints =====

    @GetMapping("/{studentId}/photo")
    @Operation(summary = "Get Profile Photo", description = "Stream the student profile photo stored in MongoDB.")
    public ResponseEntity<byte[]> getPhoto(@PathVariable String studentId) {
        StudentProfileServiceImpl impl = (StudentProfileServiceImpl) service;
        byte[] data = impl.getPhotoData(studentId);
        if (data == null || data.length == 0) {
            return ResponseEntity.notFound().build();
        }
        String contentType = impl.getPhotoContentType(studentId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, contentType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"photo\"")
                .body(data);
    }
}
