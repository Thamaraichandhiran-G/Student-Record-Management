package com.scholarvault.adminservice.repository;

import com.scholarvault.adminservice.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SectionRepository extends JpaRepository<Section, Integer> {
    List<Section> findByDepartmentId(Integer departmentId);
}
