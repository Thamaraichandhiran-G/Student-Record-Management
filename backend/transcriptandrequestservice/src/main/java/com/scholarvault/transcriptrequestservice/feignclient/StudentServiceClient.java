package com.scholarvault.transcriptrequestservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "student-profile-service")
public interface StudentServiceClient {

    @GetMapping("/students/{studentId}")
    Object getProfile(@PathVariable("studentId") String studentId);
}
