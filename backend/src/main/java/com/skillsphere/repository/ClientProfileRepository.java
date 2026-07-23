package com.skillsphere.repository;

import com.skillsphere.model.ClientProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClientProfileRepository extends MongoRepository<ClientProfile, String> {
    Optional<ClientProfile> findByUserId(String userId);
}
