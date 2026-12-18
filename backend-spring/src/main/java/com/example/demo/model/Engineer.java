package com.example.demo.model;


import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "engineers")
@CompoundIndex(name = "tier_spec_workload_idx", def = "{'tier': 1, 'specialization': 1, 'activeTicketsCount': 1}")
public class Engineer {

    @Id
    private String id;
    private String name;
    private String tier; // "TIER_1" or "TIER_2"
    private String specialization; // "GENERAL", "NETWORK", "DATABASE"
    private int yearsExperience;
    private int activeTicketsCount;

    public Engineer() {}

    public Engineer(String name, String tier, String specialization, int yearsExperience, int activeTicketsCount) {
        this.name = name;
        this.tier = tier;
        this.specialization = specialization;
        this.yearsExperience = yearsExperience;
        this.activeTicketsCount = activeTicketsCount;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getTier() { return tier; }
    public void setTier(String tier) { this.tier = tier; }

    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }

    public int getYearsExperience() { return yearsExperience; }
    public void setYearsExperience(int yearsExperience) { this.yearsExperience = yearsExperience; }

    public int getActiveTicketsCount() { return activeTicketsCount; }
    public void setActiveTicketsCount(int activeTicketsCount) { this.activeTicketsCount = activeTicketsCount; }
}
