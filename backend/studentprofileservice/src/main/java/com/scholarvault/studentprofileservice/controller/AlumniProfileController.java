package com.scholarvault.studentprofileservice.controller;

import com.scholarvault.studentprofileservice.entity.AlumniProfile;
import com.scholarvault.studentprofileservice.repository.AlumniProfileRepository;
import com.scholarvault.studentprofileservice.utils.StudentNotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/students/alumni")
@RequiredArgsConstructor
@Tag(name = "Alumni Profile", description = "Alumni Profile CRUD Operations")
public class AlumniProfileController {

    private final AlumniProfileRepository repository;

    @PostMapping
    @Operation(summary = "Create alumni profile", description = "Create a new alumni profile when approved.")
    public ResponseEntity<AlumniProfile> createProfile(@RequestBody AlumniProfile profile) {
        // Set defaults
        profile.setCurrentYear("ALUMNI");
        profile.setStatus("ALUMNI");
        profile.setIsApproved(true);
        if (profile.getApprovedAt() == null) {
            profile.setApprovedAt(java.time.Instant.now().toString());
        }
        return ResponseEntity.ok(repository.save(profile));
    }

    @GetMapping("/me")
    @Operation(summary = "Get self alumni profile", description = "Retrieve the profile of the currently logged-in alumni by email.")
    public ResponseEntity<AlumniProfile> getMyProfile(@RequestHeader("loggedInUser") String email) {
        List<AlumniProfile> profiles = repository.findByEmail(email);
        if (profiles.isEmpty()) {
            throw new StudentNotFoundException("Alumni profile not found for email: " + email);
        }
        return ResponseEntity.ok(profiles.get(0));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get alumni profile by User ID", description = "Retrieve an alumni profile by MySQL User ID.")
    public ResponseEntity<AlumniProfile> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(
                repository.findByUserId(userId)
                        .orElseThrow(
                                () -> new StudentNotFoundException("Alumni profile not found for User ID: " + userId)));
    }

    @GetMapping("/{studentId}")
    @Operation(summary = "Get alumni profile by student/roll ID", description = "Retrieve an alumni profile by roll number.")
    public ResponseEntity<AlumniProfile> getByStudentId(@PathVariable String studentId) {
        String cleanId = studentId.trim();
        return repository.findByStudentIdIgnoreCase(cleanId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    @Operation(summary = "Get all alumni profiles", description = "Retrieve all approved alumni profiles.")
    public ResponseEntity<List<AlumniProfile>> getAllProfiles() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PutMapping("/{studentId}")
    @Operation(summary = "Update alumni profile", description = "Update an existing alumni profile.")
    public ResponseEntity<AlumniProfile> updateProfile(
            @PathVariable String studentId,
            @RequestBody AlumniProfile updatedProfile) {
        AlumniProfile existing = repository.findByStudentIdIgnoreCase(studentId.trim())
                .orElseThrow(() -> new StudentNotFoundException("Alumni profile not found: " + studentId));

        // Update fields
        if (updatedProfile.getName() != null)
            existing.setName(updatedProfile.getName());
        if (updatedProfile.getEmail() != null)
            existing.setEmail(updatedProfile.getEmail());
        if (updatedProfile.getPhone() != null)
            existing.setPhone(updatedProfile.getPhone());
        if (updatedProfile.getAddress() != null)
            existing.setAddress(updatedProfile.getAddress());
        if (updatedProfile.getDepartment() != null)
            existing.setDepartment(updatedProfile.getDepartment());
        if (updatedProfile.getProgramme() != null)
            existing.setProgramme(updatedProfile.getProgramme());
        if (updatedProfile.getPersonalDetails() != null)
            existing.setPersonalDetails(updatedProfile.getPersonalDetails());

        return ResponseEntity.ok(repository.save(existing));
    }

    @DeleteMapping("/{studentId}")
    @Operation(summary = "Delete alumni profile", description = "Remove an alumni profile.")
    public ResponseEntity<Void> deleteProfile(@PathVariable String studentId) {
        AlumniProfile profile = repository.findByStudentIdIgnoreCase(studentId.trim())
                .orElseThrow(() -> new StudentNotFoundException("Alumni profile not found: " + studentId));
        repository.delete(profile);
        return ResponseEntity.noContent().build();
    }

    // ===== Photo Endpoints =====

    @PostMapping(value = "/{studentId}/upload-photo", consumes = "multipart/form-data")
    @Operation(summary = "Upload alumni photo", description = "Upload a profile photo for an alumni.")
    public ResponseEntity<AlumniProfile> uploadPhoto(
            @PathVariable String studentId,
            @RequestPart("file") MultipartFile file) {
        try {
            AlumniProfile profile = repository.findByStudentIdIgnoreCase(studentId.trim())
                    .orElseGet(() -> AlumniProfile.builder().studentId(studentId.trim()).status("ALUMNI").build());
            profile.setPhotoData(file.getBytes());
            profile.setPhotoContentType(file.getContentType());
            return ResponseEntity.ok(repository.save(profile));
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload photo: " + e.getMessage());
        }
    }

    @GetMapping("/{studentId}/photo")
    @Operation(summary = "Get alumni photo", description = "Stream the alumni profile photo.")
    public ResponseEntity<byte[]> getPhoto(@PathVariable String studentId) {
        AlumniProfile profile = repository.findByStudentIdIgnoreCase(studentId.trim())
                .orElseThrow(() -> new StudentNotFoundException("Alumni profile not found: " + studentId));
        if (profile.getPhotoData() == null || profile.getPhotoData().length == 0) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, profile.getPhotoContentType())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"photo\"")
                .body(profile.getPhotoData());
    }
}
