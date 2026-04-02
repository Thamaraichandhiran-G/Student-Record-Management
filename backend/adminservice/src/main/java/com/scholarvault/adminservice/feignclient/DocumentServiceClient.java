package com.scholarvault.adminservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;

@FeignClient(name = "document-management-service")
public interface DocumentServiceClient {

    @GetMapping("/documents/pending")
    List<Object> getPendingVerifications();
}
