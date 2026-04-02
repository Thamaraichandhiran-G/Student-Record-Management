package com.scholarvault.transcriptrequestservice.repository;

import com.scholarvault.transcriptrequestservice.entity.TranscriptRequest;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TranscriptRequestRepository extends MongoRepository<TranscriptRequest, String> {
    List<TranscriptRequest> findByStudentId(String studentId);

    Optional<TranscriptRequest> findByRequestId(String requestId);
}
