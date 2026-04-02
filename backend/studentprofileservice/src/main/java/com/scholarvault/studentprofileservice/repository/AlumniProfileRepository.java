package com.scholarvault.studentprofileservice.repository;

import com.scholarvault.studentprofileservice.entity.AlumniProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AlumniProfileRepository extends MongoRepository<AlumniProfile, String> {
    Optional<AlumniProfile> findByStudentId(String studentId);

    Optional<AlumniProfile> findByStudentIdIgnoreCase(String studentId);

    Optional<AlumniProfile> findByUserId(Long userId);

    List<AlumniProfile> findByEmail(String email);

    List<AlumniProfile> findByNameContainingIgnoreCase(String name);
}
