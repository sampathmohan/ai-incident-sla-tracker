package com.example.demo.model;


import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "tickets")
public class Ticket {

    @Id
    private String id;
    private String title;
    private String description;
    private String priority = "P3"; // Default fallback P3 ("P1", "P2", "P3", "P4")
    private String category = "GENERAL"; // Default fallback GENERAL
    private String status = "OPEN"; // "OPEN", "IN_PROGRESS", "RESOLVED"
    private Double breachProbability; // Output from Python Random Forest (0.0 to 1.0)
    private String assignedEngineerId;
    private String assignedEngineerName;
    private Instant createdAt;
    private Instant slaDeadline;

    public Ticket() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Double getBreachProbability() { return breachProbability; }
    public void setBreachProbability(Double breachProbability) { this.breachProbability = breachProbability; }

    public String getAssignedEngineerId() { return assignedEngineerId; }
    public void setAssignedEngineerId(String assignedEngineerId) { this.assignedEngineerId = assignedEngineerId; }

    public String getAssignedEngineerName() { return assignedEngineerName; }
    public void setAssignedEngineerName(String assignedEngineerName) { this.assignedEngineerName = assignedEngineerName; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getSlaDeadline() { return slaDeadline; }
    public void setSlaDeadline(Instant slaDeadline) { this.slaDeadline = slaDeadline; }
}
