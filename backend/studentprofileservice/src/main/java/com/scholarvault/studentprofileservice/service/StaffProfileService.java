package com.scholarvault.studentprofileservice.service;

import com.scholarvault.studentprofileservice.entity.StaffProfile;
import java.util.List;

public interface StaffProfileService {
    StaffProfile createStaffProfile(StaffProfile profile);

    StaffProfile getStaffProfileByUserId(Long userId);

    StaffProfile updateStaffProfile(Long userId, StaffProfile updatedProfile);

    List<StaffProfile> getAllStaffProfiles();

    void deleteStaffProfile(Long userId);
}
