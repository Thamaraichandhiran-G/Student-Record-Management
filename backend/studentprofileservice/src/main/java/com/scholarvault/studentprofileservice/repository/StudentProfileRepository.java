package com.scholarvault.studentprofileservice.repository;

import com.scholarvault.studentprofileservice.entity.StudentProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentProfileRepository extends MongoRepository<StudentProfile, String> {
    Optional<StudentProfile> findByStudentId(String studentId);

    Optional<StudentProfile> findByStudentIdIgnoreCase(String studentId);

    Optional<StudentProfile> findByUserId(Long userId);

    List<StudentProfile> findByEmail(String email);

    List<StudentProfile> findByNameContainingIgnoreCase(String name);
}
