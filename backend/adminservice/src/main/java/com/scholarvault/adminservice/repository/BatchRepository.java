package com.scholarvault.adminservice.repository;

import com.scholarvault.adminservice.entity.Batch;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BatchRepository extends MongoRepository<Batch, String> {
    List<Batch> findByDepartmentId(String departmentId);
}
