package com.scholarvault.adminservice.service;

import com.scholarvault.adminservice.entity.AcademicYear;
import com.scholarvault.adminservice.entity.AuditLog;
import com.scholarvault.adminservice.entity.Course;
import com.scholarvault.adminservice.entity.Department;
import com.scholarvault.adminservice.entity.Section;
import com.scholarvault.adminservice.entity.RetentionPolicy;
import java.util.List;
import java.util.Map;

public interface AdminService {
        void logAction(String action, String user, String role, String target, String ip, String details);

        List<AuditLog> getAllAuditLogs();

        // Course CRUD
        Course addCourse(Course course);

        List<Course> getAllCourses();

        Course updateCourse(Integer id, Course course);

        void deleteCourse(Integer id);

        // Batch CRUD (Mapped to AcademicYear in MySQL)
        AcademicYear addBatch(AcademicYear academicYear);

        List<AcademicYear> getAllBatches();

        AcademicYear updateBatch(Integer id, AcademicYear academicYear);

        void deleteBatch(Integer id);

        // Department CRUD
        Department addDepartment(Department department);

        List<Department> getAllDepartments();

        Department updateDepartment(Integer id, Department department);

        void deleteDepartment(Integer id);

        // Section CRUD
        Section addSection(Section section);

        List<Section> getAllSections();

        List<Section> getSectionsByDepartment(Integer departmentId);

        Section updateSection(Integer id, Section section);

        void deleteSection(Integer id);

        Object getPendingVerifications();

        Map<String, Object> getStats();

        // User Management via AuthServiceClient
        Object addUser(Object userRequest);

        List<Object> getAllUsers();

        void updateUser(Long userId, Object userRequest);

        void deleteUser(Long userId);

        void updateUserStatus(Long userId, String status);

        // Retention Policy
        RetentionPolicy getRetentionPolicy(String dataType);

        List<RetentionPolicy> getAllRetentionPolicies();

        RetentionPolicy updateRetentionPolicy(RetentionPolicy policy);

        void deleteRetentionPolicy(Long id);
}
