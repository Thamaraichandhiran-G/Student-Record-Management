package com.scholarvault.studentprofileservice.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Handles in-document binary storage for student photos and ID cards.
 * Files are stored directly in the StudentProfile MongoDB document as byte
 * arrays.
 * This replaces the previous Cloudinary-based implementation for simpler,
 * self-contained management.
 */
@Service
public class MongoFileStorageService {

    /**
     * Reads a multipart file and returns its bytes.
     */
    public byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException e) {
            throw new RuntimeException("Failed to read file: " + e.getMessage(), e);
        }
    }

    /**
     * Returns the content-type of the uploaded file (e.g. "image/jpeg").
     */
    public String getContentType(MultipartFile file) {
        String ct = file.getContentType();
        return (ct != null && !ct.isBlank()) ? ct : "application/octet-stream";
    }
}
