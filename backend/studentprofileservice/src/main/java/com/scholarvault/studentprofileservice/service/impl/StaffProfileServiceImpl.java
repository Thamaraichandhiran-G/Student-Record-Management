package com.scholarvault.studentprofileservice.service.impl;

import com.scholarvault.studentprofileservice.entity.StaffProfile;
import com.scholarvault.studentprofileservice.repository.StaffProfileRepository;
import com.scholarvault.studentprofileservice.service.StaffProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StaffProfileServiceImpl implements StaffProfileService {

    private final StaffProfileRepository repository;

    @Override
    public StaffProfile createStaffProfile(StaffProfile profile) {
        return repository.save(profile);
    }

    @Override
    public StaffProfile getStaffProfileByUserId(Long userId) {
        return repository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Staff profile not found for User ID: " + userId));
    }

    @Override
    public StaffProfile updateStaffProfile(Long userId, StaffProfile updatedProfile) {
        StaffProfile existing = getStaffProfileByUserId(userId);
        existing.setName(updatedProfile.getName());
        existing.setPhone(updatedProfile.getPhone());
        existing.setDepartment(updatedProfile.getDepartment());
        existing.setDesignation(updatedProfile.getDesignation());
        existing.setStatus(updatedProfile.getStatus());
        existing.setAdditionalDetails(updatedProfile.getAdditionalDetails());
        return repository.save(existing);
    }

    @Override
    public List<StaffProfile> getAllStaffProfiles() {
        return repository.findAll();
    }

    @Override
    public void deleteStaffProfile(Long userId) {
        StaffProfile profile = getStaffProfileByUserId(userId);
        repository.delete(profile);
    }
}
