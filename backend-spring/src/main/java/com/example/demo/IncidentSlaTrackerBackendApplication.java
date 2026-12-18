package com.example.demo;

import com.example.demo.model.Engineer;
import com.example.demo.model.User;
import com.example.demo.repository.EngineerRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@SpringBootApplication
public class IncidentSlaTrackerBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(IncidentSlaTrackerBackendApplication.class, args);
    }

    @Bean
    CommandLineRunner seedEngineers(EngineerRepository engineerRepository) {
        return args -> {
            if (engineerRepository.count() == 0) {
                engineerRepository.saveAll(List.of(
                    new Engineer("Aarav Sharma", "TIER_1", "GENERAL", 1, 2),
                    new Engineer("Priya Nair", "TIER_1", "NETWORK", 2, 1),
                    new Engineer("Vikram Rao", "TIER_2", "DATABASE", 5, 1),
                    new Engineer("Ananya Verma", "TIER_2", "NETWORK", 6, 0)
                ));
                System.out.println("✅ Seeded initial Tier 1 & Tier 2 engineers into MongoDB Atlas!");
            } else {
                System.out.println("ℹ️ Engineers already exist in MongoDB Atlas. Count: " + engineerRepository.count());
            }
        };
    }

    @Bean
    CommandLineRunner seedUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepository.existsByEmail("admin@servicenow.local")) {
                userRepository.save(new User(
                        "IT Operations Engineer",
                        "admin@servicenow.local",
                        passwordEncoder.encode("Admin@123"),
                        "ENGINEER",
                        "Cloud Infrastructure"
                ));
                System.out.println("✅ Seeded default ENGINEER account: admin@servicenow.local");
            }
            if (!userRepository.existsByEmail("user@servicenow.local")) {
                userRepository.save(new User(
                        "Enterprise Employee",
                        "user@servicenow.local",
                        passwordEncoder.encode("User@123"),
                        "USER",
                        "Product Engineering"
                ));
                System.out.println("✅ Seeded default USER account: user@servicenow.local");
            }
        };
    }
}
