package com.example.demo.service;

import com.example.demo.model.Engineer;
import com.example.demo.model.Ticket;
import com.example.demo.repository.EngineerRepository;
import com.example.demo.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final EngineerRepository engineerRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ai.service.url:http://localhost:8000}")
    private String aiServiceUrl = "http://localhost:8000";

    public TicketService(TicketRepository ticketRepository, EngineerRepository engineerRepository) {
        this.ticketRepository = ticketRepository;
        this.engineerRepository = engineerRepository;
    }

    public Ticket createTicket(Ticket ticket) {
        // 1. Call Python FastAPI AI Microservice (Port 8000)
        try {
            Map<String, Object> aiRequest = Map.of(
                "title", ticket.getTitle() != null ? ticket.getTitle() : "",
                "description", ticket.getDescription() != null ? ticket.getDescription() : "",
                "reassignment_count", 0
            );

            String predictUrl = (aiServiceUrl != null ? aiServiceUrl.replaceAll("/+$", "") : "http://localhost:8000")
                    + "/predict";
            @SuppressWarnings("unchecked")
            Map<String, Object> aiResponse = restTemplate.postForObject(
                predictUrl, aiRequest, Map.class
            );

            if (aiResponse != null) {
                ticket.setPriority((String) aiResponse.getOrDefault("priority", "P3"));
                ticket.setCategory((String) aiResponse.getOrDefault("category", "GENERAL"));
                Object prob = aiResponse.get("breach_probability");
                if (prob instanceof Number) {
                    ticket.setBreachProbability(((Number) prob).doubleValue());
                }
            }
        } catch (Exception e) {
            System.out.println("⚠️ AI Service unreachable, using P3/GENERAL fallbacks: " + e.getMessage());
        }

        // 2. Apply P3 and GENERAL fallbacks if missing
        if (ticket.getPriority() == null || ticket.getPriority().isBlank()) {
            ticket.setPriority("P3");
        }
        if (ticket.getCategory() == null || ticket.getCategory().isBlank()) {
            ticket.setCategory("GENERAL");
        }
        if (ticket.getBreachProbability() == null) {
            ticket.setBreachProbability(0.15);
        }

        ticket.setStatus("OPEN");
        ticket.setCreatedAt(Instant.now());
        ticket.setSlaDeadline(calculateSlaDeadline(ticket.getPriority(), ticket.getCreatedAt()));

        // 3. Route P1, P2, or high breach risk (>= 0.70) to TIER_2; others to TIER_1
        boolean needsSenior = ticket.getPriority().equalsIgnoreCase("P1")
                || ticket.getPriority().equalsIgnoreCase("P2")
                || ticket.getBreachProbability() >= 0.70;
        String targetTier = needsSenior ? "TIER_2" : "TIER_1";

        List<Engineer> candidates = engineerRepository
                .findByTierAndSpecializationOrderByActiveTicketsCountAsc(targetTier, ticket.getCategory().toUpperCase());

        if (candidates.isEmpty()) {
            candidates = engineerRepository.findByTierOrderByActiveTicketsCountAsc(targetTier);
        }

        if (!candidates.isEmpty()) {
            Engineer assigned = candidates.get(0);
            ticket.setAssignedEngineerId(assigned.getId());
            ticket.setAssignedEngineerName(assigned.getName() + " (" + assigned.getTier() + ")");

            assigned.setActiveTicketsCount(assigned.getActiveTicketsCount() + 1);
            engineerRepository.save(assigned);
        }

        return ticketRepository.save(ticket);
    }

    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    public List<Engineer> getAllEngineers() {
        return engineerRepository.findAll();
    }

    public Ticket resolveTicket(String ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found: " + ticketId));

        if (!"RESOLVED".equalsIgnoreCase(ticket.getStatus())) {
            ticket.setStatus("RESOLVED");

            if (ticket.getAssignedEngineerId() != null) {
                engineerRepository.findById(ticket.getAssignedEngineerId()).ifPresent(eng -> {
                    eng.setActiveTicketsCount(Math.max(0, eng.getActiveTicketsCount() - 1));
                    engineerRepository.save(eng);
                });
            }
            ticketRepository.save(ticket);
        }
        return ticket;
    }

    private Instant calculateSlaDeadline(String priority, Instant createdAt) {
        return switch (priority.toUpperCase()) {
            case "P1" -> createdAt.plus(2, ChronoUnit.HOURS);
            case "P2" -> createdAt.plus(4, ChronoUnit.HOURS);
            case "P4" -> createdAt.plus(72, ChronoUnit.HOURS);
            default -> createdAt.plus(24, ChronoUnit.HOURS);
        };
    }
}
