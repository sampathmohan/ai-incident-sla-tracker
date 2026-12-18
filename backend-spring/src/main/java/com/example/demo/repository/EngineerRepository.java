package com.example.demo.repository;

import com.example.demo.model.Engineer;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface EngineerRepository extends MongoRepository<Engineer, String> {
    // Finds engineers matching Tier and Specialization, ordered by lowest workload first
    List<Engineer> findByTierAndSpecializationOrderByActiveTicketsCountAsc(String tier, String specialization);

    // Fallback: finds any engineer in that Tier ordered by lowest workload
    List<Engineer> findByTierOrderByActiveTicketsCountAsc(String tier);
}
