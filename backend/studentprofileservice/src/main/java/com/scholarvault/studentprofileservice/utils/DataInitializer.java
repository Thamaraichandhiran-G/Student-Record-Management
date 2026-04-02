package com.scholarvault.studentprofileservice.utils;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.scholarvault.studentprofileservice.entity.GraduatedStudent;
import com.scholarvault.studentprofileservice.entity.StudentProfile;
import com.scholarvault.studentprofileservice.repository.GraduatedStudentRepository;
import com.scholarvault.studentprofileservice.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final GraduatedStudentRepository graduatedRepository;
    private final StudentProfileRepository profileRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void run(String... args) throws Exception {
        seedGraduatedStudents();
        seedStudentProfiles();
    }

    private void seedGraduatedStudents() {
        log.info("Checking graduated students database...");
        try {
            ClassPathResource resource = new ClassPathResource("graduated_students_seed.json");
            if (resource.exists()) {
                try (InputStream inputStream = resource.getInputStream()) {
                    @SuppressWarnings("unchecked")
                    List<GraduatedStudent> students = objectMapper.readValue(inputStream,
                            new TypeReference<List<GraduatedStudent>>() {
                            });
                    if (students != null) {
                        int seededCount = 0;
                        for (GraduatedStudent s : students) {
                            if (graduatedRepository.findByStudentIdIgnoreCase(s.getStudentId()).isEmpty()) {
                                graduatedRepository.save(s);
                                log.info("Seeded missing graduated student: {}", s.getStudentId());
                                seededCount++;
                            }
                        }
                        log.info("Finished graduated students check. Seeded {} new records. Total in DB: {}",
                                seededCount, graduatedRepository.count());
                    }
                }
            } else {
                log.error("Resource NOT FOUND: graduated_students_seed.json");
            }
        } catch (Exception e) {
            log.error("Failed to seed graduated students", e);
        }
    }

    private void seedStudentProfiles() {
        log.info("Checking student profiles database...");
        try {
            ClassPathResource resource = new ClassPathResource("student_profiles_seed.json");
            if (resource.exists()) {
                try (InputStream inputStream = resource.getInputStream()) {
                    @SuppressWarnings("unchecked")
                    List<StudentProfile> profiles = objectMapper.readValue(inputStream,
                            new TypeReference<List<StudentProfile>>() {
                            });
                    if (profiles != null) {
                        int seededCount = 0;
                        for (StudentProfile p : profiles) {
                            if (profileRepository.findByStudentIdIgnoreCase(p.getStudentId()).isEmpty()) {
                                profileRepository.save(p);
                                log.info("Seeded missing student profile: {}", p.getStudentId());
                                seededCount++;
                            }
                        }
                        log.info("Finished student profiles check. Seeded {} new records. Total in DB: {}", seededCount,
                                profileRepository.count());
                    }
                }
            } else {
                log.error("Resource NOT FOUND: student_profiles_seed.json");
            }
        } catch (Exception e) {
            log.error("Failed to seed student profiles", e);
        }
    }
}
