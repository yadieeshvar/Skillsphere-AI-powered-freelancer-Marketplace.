package com.skillsphere.repository;

import com.skillsphere.model.Application;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends MongoRepository<Application, String> {
    List<Application> findByJobId(String jobId);
    List<Application> findByFreelancerId(String freelancerId);
    Optional<Application> findByJobIdAndFreelancerId(String jobId, String freelancerId);
}
