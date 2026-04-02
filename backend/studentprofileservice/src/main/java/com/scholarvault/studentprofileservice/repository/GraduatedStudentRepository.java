package com.scholarvault.studentprofileservice.repository;

import com.scholarvault.studentprofileservice.entity.GraduatedStudent;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface GraduatedStudentRepository extends MongoRepository<GraduatedStudent, String> {
    Optional<GraduatedStudent> findByStudentId(String studentId);

    Optional<GraduatedStudent> findByStudentIdIgnoreCase(String studentId);
}
