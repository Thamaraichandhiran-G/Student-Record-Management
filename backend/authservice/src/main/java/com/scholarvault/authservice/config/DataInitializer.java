package com.scholarvault.authservice.config;

import com.scholarvault.authservice.entity.Role;
import com.scholarvault.authservice.repository.RoleRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;

    @Override
    public void run(String... args) throws Exception {
        seedRoles();
    }

    private void seedRoles() {
        if (roleRepository.count() == 0) {
            Role admin = Role.builder().name("ADMIN").build();
            Role registrar = Role.builder().name("REGISTRAR").build();
            Role student = Role.builder().name("STUDENT").build();
            Role alumni = Role.builder().name("ALUMNI").build();

            roleRepository.saveAll(Arrays.asList(admin, registrar, student, alumni));
            System.out.println("Roles seeded successfully: ADMIN, REGISTRAR, STUDENT, ALUMNI");
        }
    }
}
