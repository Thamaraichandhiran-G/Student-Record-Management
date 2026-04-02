package com.scholarvault.adminservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "student-profile-service")
public interface StudentProfileServiceClient {

    @PostMapping("/students")
    Object createProfile(@RequestBody Object profile);

    @GetMapping("/students/{studentId}")
    Object getProfile(@PathVariable("studentId") String studentId);

    @PostMapping("/staff")
    Object createStaffProfile(@RequestBody Object profile);

    @GetMapping("/staff/user/{userId}")
    Object getStaffProfileByUserId(@PathVariable("userId") Long userId);

    @PutMapping("/staff/user/{userId}")
    Object updateStaffProfile(@PathVariable("userId") Long userId, @RequestBody Object profile);

    @DeleteMapping("/staff/user/{userId}")
    void deleteStaffProfile(@PathVariable("userId") Long userId);

    @DeleteMapping("/students/user/{userId}")
    void deleteStudentProfileByUserId(@PathVariable("userId") Long userId);
}
