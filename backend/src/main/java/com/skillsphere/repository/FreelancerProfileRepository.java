package com.skillsphere.repository;

import com.skillsphere.model.FreelancerProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FreelancerProfileRepository extends MongoRepository<FreelancerProfile, String> {
    Optional<FreelancerProfile> findByUserId(String userId);
    List<FreelancerProfile> findByIsApproved(boolean isApproved);
}
