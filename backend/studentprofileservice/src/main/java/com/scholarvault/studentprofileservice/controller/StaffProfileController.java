package com.scholarvault.studentprofileservice.controller;

import com.scholarvault.studentprofileservice.entity.StaffProfile;
import com.scholarvault.studentprofileservice.service.StaffProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/staff")
@RequiredArgsConstructor
@Tag(name = "Staff Profile", description = "Admin and Registrar Profile Operations")
public class StaffProfileController {

    private final StaffProfileService service;

    @PostMapping
    @Operation(summary = "Create staff profile", description = "Create a new profile for Admin or Registrar.")
    public ResponseEntity<StaffProfile> createStaffProfile(@RequestBody StaffProfile profile) {
        return ResponseEntity.ok(service.createStaffProfile(profile));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get staff profile by User ID", description = "Retrieve a staff profile associated with a specific MySQL User ID.")
    public ResponseEntity<StaffProfile> getStaffProfileByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(service.getStaffProfileByUserId(userId));
    }

    @PutMapping("/user/{userId}")
    @Operation(summary = "Update staff profile", description = "Update an existing staff profile.")
    public ResponseEntity<StaffProfile> updateStaffProfile(
            @PathVariable Long userId,
            @RequestBody StaffProfile profile) {
        return ResponseEntity.ok(service.updateStaffProfile(userId, profile));
    }

    @GetMapping
    @Operation(summary = "Get all staff profiles", description = "Retrieve a list of all staff members.")
    public ResponseEntity<List<StaffProfile>> getAllStaffProfiles() {
        return ResponseEntity.ok(service.getAllStaffProfiles());
    }

    @DeleteMapping("/user/{userId}")
    @Operation(summary = "Delete staff profile", description = "Remove a staff profile from the system.")
    public ResponseEntity<Void> deleteStaffProfile(@PathVariable Long userId) {
        service.deleteStaffProfile(userId);
        return ResponseEntity.noContent().build();
    }
}
