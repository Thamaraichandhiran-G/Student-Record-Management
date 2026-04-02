package com.scholarvault.studentprofileservice.feignclient;

import com.scholarvault.studentprofileservice.dto.AuthResponse;
import com.scholarvault.studentprofileservice.dto.RegisterRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "auth-service")
public interface AuthServiceClient {

    @PostMapping("/auth/register")
    AuthResponse register(@RequestBody RegisterRequest request);

    @org.springframework.web.bind.annotation.DeleteMapping("/auth/users/{userId}")
    void deleteUser(@org.springframework.web.bind.annotation.PathVariable("userId") Long userId);
}
