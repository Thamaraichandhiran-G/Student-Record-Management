package com.scholarvault.studentprofileservice.repository;

import com.scholarvault.studentprofileservice.entity.StaffProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface StaffProfileRepository extends MongoRepository<StaffProfile, String> {
    Optional<StaffProfile> findByUserId(Long userId);
}
