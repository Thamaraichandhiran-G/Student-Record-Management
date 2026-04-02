package com.scholarvault.studentprofileservice.controller;

import com.scholarvault.studentprofileservice.entity.GraduatedStudent;
import com.scholarvault.studentprofileservice.repository.GraduatedStudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/students/graduated")
@RequiredArgsConstructor
public class GraduatedStudentController {

    private final GraduatedStudentRepository graduatedStudentRepository;

    @GetMapping("/count")
    public ResponseEntity<Long> getGraduatedCount() {
        return ResponseEntity.ok(graduatedStudentRepository.count());
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<GraduatedStudent> getGraduatedStudent(@PathVariable String studentId) {
        String cleanId = studentId.trim();
        return graduatedStudentRepository.findByStudentIdIgnoreCase(cleanId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/all")
    public ResponseEntity<List<GraduatedStudent>> getAllGraduatedStudents() {
        return ResponseEntity.ok(graduatedStudentRepository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<String> seedGraduatedStudents(@RequestBody List<GraduatedStudent> students) {
        if (students != null && !students.isEmpty()) {
            graduatedStudentRepository.saveAll(students);
            return ResponseEntity.ok("Graduated students seeded successfully");
        }
        return ResponseEntity.badRequest().body("No student data provided");
    }
}
