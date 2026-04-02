package com.scholarvault.reportservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;

@FeignClient(name = "student-profile-service")
public interface StudentServiceClient {

    @GetMapping("/students/{studentId}")
    Object getProfile(@PathVariable("studentId") String studentId);

    @GetMapping("/students")
    List<Object> getAllProfiles();

    @GetMapping("/students/alumni/{studentId}")
    Object getAlumniProfile(@PathVariable("studentId") String studentId);
}
