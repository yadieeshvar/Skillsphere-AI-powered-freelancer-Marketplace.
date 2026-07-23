package com.skillsphere.service;

import com.skillsphere.model.*;
import com.skillsphere.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SkillRepository skillRepository;
    private final FreelancerProfileRepository freelancerProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final JobRepository jobRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedCategories();
        seedSkills();
        seedUsersAndProfiles();
    }

    private void seedCategories() {
        if (categoryRepository.count() > 0) {
            log.info("Categories already seeded.");
            return;
        }

        List<Category> categories = Arrays.asList(
                Category.builder().name("Software Development").slug("software-development").description("Web, mobile, desktop and system programming").icon("code").color("#3b82f6").build(),
                Category.builder().name("Design & Creative").slug("design-creative").description("UI/UX, graphic, logo and motion design").icon("palette").color("#8b5cf6").build(),
                Category.builder().name("Writing & Translation").slug("writing-translation").description("Copywriting, technical writing and localization").icon("edit").color("#ec4899").build(),
                Category.builder().name("Marketing & Sales").slug("marketing-sales").description("SEO, social media, PPC, and funnel creation").icon("trending-up").color("#f59e0b").build(),
                Category.builder().name("Admin Support").slug("admin-support").description("Virtual assistance, data entry and project support").icon("briefcase").color("#10b981").build(),
                Category.builder().name("Finance & Accounting").slug("finance-accounting").description("Bookkeeping, tax planning and business plans").icon("dollar-sign").color("#06b6d4").build()
        );

        categoryRepository.saveAll(categories);
        log.info("Seeded default Categories.");
    }

    private void seedSkills() {
        if (skillRepository.count() > 0) {
            log.info("Skills already seeded.");
            return;
        }

        List<Skill> skills = Arrays.asList(
                Skill.builder().name("React").slug("react").category("Software Development").build(),
                Skill.builder().name("Node.js").slug("node-js").category("Software Development").build(),
                Skill.builder().name("Java").slug("java").category("Software Development").build(),
                Skill.builder().name("Spring Boot").slug("spring-boot").category("Software Development").build(),
                Skill.builder().name("Python").slug("python").category("Software Development").build(),
                Skill.builder().name("Docker").slug("docker").category("Software Development").build(),
                Skill.builder().name("AWS").slug("aws").category("Software Development").build(),
                Skill.builder().name("UI/UX Design").slug("ui-ux-design").category("Design & Creative").build(),
                Skill.builder().name("Figma").slug("figma").category("Design & Creative").build(),
                Skill.builder().name("Copywriting").slug("copywriting").category("Writing & Translation").build(),
                Skill.builder().name("SEO").slug("seo").category("Marketing & Sales").build(),
                Skill.builder().name("Data Entry").slug("data-entry").category("Admin Support").build()
        );

        skillRepository.saveAll(skills);
        log.info("Seeded default Skills.");
    }

    private void seedUsersAndProfiles() {
        if (userRepository.count() > 0) {
            log.info("Users and Profiles already seeded.");
            return;
        }

        // 1. Seed Admin
        User admin = User.builder()
                .name("System Administrator")
                .email("admin@skillsphere.com")
                .password(passwordEncoder.encode("Password@123"))
                .role("admin")
                .isEmailVerified(true)
                .build();
        userRepository.save(admin);
        log.info("Seeded Admin: admin@skillsphere.com / Password@123");

        // 2. Seed Freelancers
        User freelancer1 = User.builder()
                .name("Alex Rivers")
                .email("alex@skillsphere.com")
                .password(passwordEncoder.encode("Password@123"))
                .role("freelancer")
                .isEmailVerified(true)
                .avatar("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150")
                .build();
        userRepository.save(freelancer1);

        FreelancerProfile fProfile1 = FreelancerProfile.builder()
                .userId(freelancer1.getId())
                .title("Full Stack Web Developer")
                .bio("Experienced software engineer specializing in modern React, Java, and Spring Boot. High-performance REST APIs and responsive visual layouts are my forte.")
                .skills(Arrays.asList(
                        new FreelancerProfile.SkillItem("React", "expert"),
                        new FreelancerProfile.SkillItem("Java", "expert"),
                        new FreelancerProfile.SkillItem("Spring Boot", "expert")
                ))
                .hourlyRate(45.0)
                .location(new FreelancerProfile.Location("Mumbai", "India", 19.076, 72.8777))
                .experience(Collections.singletonList(
                        new FreelancerProfile.Experience("Tech Solutions Inc", "Senior Developer", LocalDateTime.now().minusYears(3), null, "Lead development of cloud SaaS application", true)
                ))
                .education(Collections.singletonList(
                        new FreelancerProfile.Education("IIT Bombay", "B.Tech Computer Science", "Engineering", LocalDateTime.now().minusYears(5), LocalDateTime.now().minusYears(1))
                ))
                .badge("gold")
                .reputationScore(92.0)
                .completedProjects(12)
                .isApproved(true)
                .build();
        freelancerProfileRepository.save(fProfile1);

        User freelancer2 = User.builder()
                .name("Emma Stone")
                .email("emma@skillsphere.com")
                .password(passwordEncoder.encode("Password@123"))
                .role("freelancer")
                .isEmailVerified(true)
                .avatar("https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150")
                .build();
        userRepository.save(freelancer2);

        FreelancerProfile fProfile2 = FreelancerProfile.builder()
                .userId(freelancer2.getId())
                .title("Creative UI/UX Designer")
                .bio("Passionate about transforming complex layouts into clean, intuitive, and high-fidelity user experiences. Certified Figma professional.")
                .skills(Arrays.asList(
                        new FreelancerProfile.SkillItem("UI/UX Design", "expert"),
                        new FreelancerProfile.SkillItem("Figma", "expert")
                ))
                .hourlyRate(35.0)
                .location(new FreelancerProfile.Location("Mumbai", "India", 19.076, 72.8777))
                .badge("silver")
                .reputationScore(85.0)
                .completedProjects(6)
                .isApproved(true)
                .build();
        freelancerProfileRepository.save(fProfile2);
        log.info("Seeded Freelancers: alex@skillsphere.com, emma@skillsphere.com");

        // 3. Seed Clients
        User client1 = User.builder()
                .name("Sophia Vance")
                .email("sophia@skillsphere.com")
                .password(passwordEncoder.encode("Password@123"))
                .role("client")
                .isEmailVerified(true)
                .avatar("https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150")
                .build();
        userRepository.save(client1);

        ClientProfile cProfile1 = ClientProfile.builder()
                .userId(client1.getId())
                .companyName("Innovate Labs")
                .companySize("11-50")
                .industry("Tech SaaS")
                .bio("Accelerating digital transformations for global enterprise corporations.")
                .location(new ClientProfile.Location("Mumbai", "India"))
                .isVerified(true)
                .totalJobsPosted(1)
                .build();
        clientProfileRepository.save(cProfile1);
        log.info("Seeded Client: sophia@skillsphere.com");

        // 4. Seed Jobs
        Category softDev = categoryRepository.findByNameIgnoreCase("Software Development").orElse(null);
        Job job = Job.builder()
                .clientId(client1.getId())
                .title("React & Spring Boot Developer for SaaS Platform")
                .description("We are looking for an experienced freelancer to join us for a 3-month contract. You will build clean glassmorphic components in React and connect them with security-hardened Spring Boot REST API services.")
                .categoryId(softDev != null ? softDev.getId() : null)
                .skills(Arrays.asList("React", "Java", "Spring Boot"))
                .budget(new Job.Budget(1000.0, 5000.0, "fixed"))
                .location(new Job.Location("Mumbai", "India", 19.076, 72.8777, true))
                .deadline(LocalDateTime.now().plusMonths(2))
                .status("open")
                .experienceLevel("intermediate")
                .build();
        jobRepository.save(job);
        log.info("Seeded sample Job: 'React & Spring Boot Developer for SaaS Platform'");
    }
}
