package com.scholarvault.adminservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@FeignClient(name = "auth-service")
public interface AuthServiceClient {

    @PostMapping("/auth/register")
    Object register(@RequestBody Object request);

    @GetMapping("/auth/users")
    List<Object> getAllUsers();

    @PutMapping("/auth/users/{userId}/status")
    void updateUserStatus(@PathVariable("userId") Long userId, @RequestParam("status") String status);

    @PutMapping("/auth/users/{userId}")
    void updateUser(@PathVariable("userId") Long userId, @RequestBody Object request);

    @DeleteMapping("/auth/users/{userId}")
    void deleteUser(@PathVariable("userId") Long userId);

    @GetMapping("/auth/stats")
    java.util.Map<String, Long> getStats();
}
