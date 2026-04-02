package com.scholarvault.adminservice.controller;

import com.scholarvault.adminservice.entity.AcademicYear;
import com.scholarvault.adminservice.entity.Course;
import com.scholarvault.adminservice.entity.Department;
import com.scholarvault.adminservice.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin Management Operations")
public class AdminController {

    private final AdminService service;

    @GetMapping("/verifications/pending")
    @Operation(summary = "Get pending verifications", description = "Retrieve a list of all pending document verifications.")
    public ResponseEntity<Object> getPendingVerifications() {
        return ResponseEntity.ok(service.getPendingVerifications());
    }

    // Course Endpoints
    @PostMapping("/courses")
    @Operation(summary = "Add a new course", description = "Create a new academic course in the system.")
    public ResponseEntity<Course> addCourse(@Valid @RequestBody Course course) {
        return ResponseEntity.ok(service.addCourse(course));
    }

    @GetMapping("/courses")
    @Operation(summary = "Get all courses", description = "Retrieve a list of all available academic courses.")
    public ResponseEntity<List<Course>> getCourses() {
        return ResponseEntity.ok(service.getAllCourses());
    }

    @PutMapping("/courses/{id}")
    @Operation(summary = "Update a course", description = "Update details of an existing academic course.")
    public ResponseEntity<Course> updateCourse(@PathVariable Integer id, @Valid @RequestBody Course course) {
        return ResponseEntity.ok(service.updateCourse(id, course));
    }

    @DeleteMapping("/courses/{id}")
    @Operation(summary = "Delete a course", description = "Remove an academic course from the system.")
    public ResponseEntity<Void> deleteCourse(@PathVariable Integer id) {
        service.deleteCourse(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/batches")
    @Operation(summary = "Add a new batch", description = "Create a new student batch for an academic year.")
    public ResponseEntity<AcademicYear> addBatch(
            @Valid @RequestBody AcademicYear academicYear) {
        return ResponseEntity.ok(service.addBatch(academicYear));
    }

    @GetMapping("/batches")
    @Operation(summary = "Get all batches", description = "Retrieve a list of all student batches.")
    public ResponseEntity<List<AcademicYear>> getBatches() {
        return ResponseEntity.ok(service.getAllBatches());
    }

    @PutMapping("/batches/{id}")
    @Operation(summary = "Update a batch", description = "Update details of an existing student batch.")
    public ResponseEntity<AcademicYear> updateBatch(@PathVariable Integer id,
            @Valid @RequestBody AcademicYear academicYear) {
        return ResponseEntity.ok(service.updateBatch(id, academicYear));
    }

    @DeleteMapping("/batches/{id}")
    @Operation(summary = "Delete a batch", description = "Remove a student batch from the system.")
    public ResponseEntity<Void> deleteBatch(@PathVariable Integer id) {
        service.deleteBatch(id);
        return ResponseEntity.ok().build();
    }

    // Department Endpoints
    @PostMapping("/departments")
    @Operation(summary = "Add a new department", description = "Create a new academic department.")
    public ResponseEntity<Department> addDepartment(@Valid @RequestBody Department department) {
        return ResponseEntity.ok(service.addDepartment(department));
    }

    @GetMapping("/departments")
    @Operation(summary = "Get all departments", description = "Retrieve a list of all academic departments.")
    public ResponseEntity<List<Department>> getDepartments() {
        return ResponseEntity.ok(service.getAllDepartments());
    }

    @PutMapping("/departments/{id}")
    @Operation(summary = "Update a department", description = "Update details of an existing academic department.")
    public ResponseEntity<Department> updateDepartment(@PathVariable Integer id,
            @Valid @RequestBody Department department) {
        return ResponseEntity.ok(service.updateDepartment(id, department));
    }

    @DeleteMapping("/departments/{id}")
    @Operation(summary = "Delete a department", description = "Remove an academic department from the system.")
    public ResponseEntity<Void> deleteDepartment(@PathVariable Integer id) {
        service.deleteDepartment(id);
        return ResponseEntity.ok().build();
    }

    // Section Endpoints
    @PostMapping("/sections")
    @Operation(summary = "Add a new section", description = "Create a new organizational section within a department.")
    public ResponseEntity<com.scholarvault.adminservice.entity.Section> addSection(
            @Valid @RequestBody com.scholarvault.adminservice.entity.Section section) {
        return ResponseEntity.ok(service.addSection(section));
    }

    @GetMapping("/sections")
    @Operation(summary = "Get all sections", description = "Retrieve a list of all academic sections.")
    public ResponseEntity<List<com.scholarvault.adminservice.entity.Section>> getSections() {
        return ResponseEntity.ok(service.getAllSections());
    }

    @GetMapping("/departments/{deptId}/sections")
    @Operation(summary = "Get sections by department", description = "Retrieve sections belonging to a specific department.")
    public ResponseEntity<List<com.scholarvault.adminservice.entity.Section>> getSectionsByDept(
            @PathVariable Integer deptId) {
        return ResponseEntity.ok(service.getSectionsByDepartment(deptId));
    }

    @PutMapping("/sections/{id}")
    @Operation(summary = "Update a section", description = "Update details of an existing section.")
    public ResponseEntity<com.scholarvault.adminservice.entity.Section> updateSection(@PathVariable Integer id,
            @Valid @RequestBody com.scholarvault.adminservice.entity.Section section) {
        return ResponseEntity.ok(service.updateSection(id, section));
    }

    @DeleteMapping("/sections/{id}")
    @Operation(summary = "Delete a section", description = "Remove a section from the system.")
    public ResponseEntity<Void> deleteSection(@PathVariable Integer id) {
        service.deleteSection(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/stats")
    @Operation(summary = "Get dashboard statistics", description = "Retrieve statistical data for the admin dashboard.")
    public ResponseEntity<java.util.Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(service.getStats());
    }

    // User Management Endpoints
    @PostMapping("/users")
    @Operation(summary = "Add a new user", description = "Create a new user account in the system.")
    public ResponseEntity<Object> addUser(@RequestBody Object userRequest) {
        return ResponseEntity.ok(service.addUser(userRequest));
    }

    @GetMapping("/users")
    @Operation(summary = "Get all users", description = "Retrieve a list of all users in the system.")
    public ResponseEntity<List<Object>> getAllUsers() {
        return ResponseEntity.ok(service.getAllUsers());
    }

    @PutMapping("/users/{userId}")
    @Operation(summary = "Update a user", description = "Update details of an existing user account.")
    public ResponseEntity<Void> updateUser(@PathVariable Long userId, @RequestBody Object userRequest) {
        service.updateUser(userId, userRequest);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/users/{userId}")
    @Operation(summary = "Delete a user", description = "Remove a user account from the system.")
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        service.deleteUser(userId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/users/{userId}/status")
    @Operation(summary = "Update user status", description = "Enable or disable a user account.")
    public ResponseEntity<Void> updateUserStatus(
            @PathVariable Long userId,
            @RequestParam String status) {
        service.updateUserStatus(userId, status);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/retention-policy")
    @Operation(summary = "Get retention policy", description = "Retrieve data retention policy for a specific data type.")
    public ResponseEntity<com.scholarvault.adminservice.entity.RetentionPolicy> getRetentionPolicy(
            @RequestParam(required = false) String dataType) {
        if (dataType == null) {
            // If No dataType, we could return all or just bad request.
            // But let's add a separate endpoint for all.
            return ResponseEntity.ok(service.getRetentionPolicy("GENERAL"));
        }
        return ResponseEntity.ok(service.getRetentionPolicy(dataType));
    }

    @GetMapping("/retention-policies")
    @Operation(summary = "Get all retention policies", description = "Retrieve all configured data retention policies.")
    public ResponseEntity<List<com.scholarvault.adminservice.entity.RetentionPolicy>> getAllRetentionPolicies() {
        return ResponseEntity.ok(service.getAllRetentionPolicies());
    }

    @DeleteMapping("/retention-policy/{id}")
    @Operation(summary = "Delete retention policy", description = "Remove a data retention policy.")
    public ResponseEntity<Void> deleteRetentionPolicy(@PathVariable Long id) {
        service.deleteRetentionPolicy(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/retention-policy")
    @Operation(summary = "Update retention policy", description = "Update data retention policy for a specific data type.")
    public ResponseEntity<com.scholarvault.adminservice.entity.RetentionPolicy> updateRetentionPolicy(
            @RequestBody com.scholarvault.adminservice.entity.RetentionPolicy policy) {
        return ResponseEntity.ok(service.updateRetentionPolicy(policy));
    }
}
