package com.scholarvault.documentmanagementservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "student-profile-service")
public interface StudentServiceClient {
    @GetMapping("/students/{studentId}")
    Object getProfile(@PathVariable String studentId);

    @GetMapping("/students/user/{userId}")
    java.util.Map<String, Object> getProfileByUserId(@PathVariable Long userId);

    @GetMapping("/students/alumni/user/{userId}")
    java.util.Map<String, Object> getAlumniProfileByUserId(@PathVariable Long userId);
}
