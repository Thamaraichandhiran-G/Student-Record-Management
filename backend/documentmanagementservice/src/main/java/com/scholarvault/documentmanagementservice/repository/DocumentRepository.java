package com.scholarvault.documentmanagementservice.repository;

import com.scholarvault.documentmanagementservice.entity.DocumentMetadata;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends MongoRepository<DocumentMetadata, String> {
    List<DocumentMetadata> findByStudentId(String studentId);

    List<DocumentMetadata> findByVerificationStatus(String status);

    List<DocumentMetadata> findByVerificationStatusNot(String status);
}
