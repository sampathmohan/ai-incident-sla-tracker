package com.example.demo.controller;

import com.example.demo.model.Engineer;
import com.example.demo.model.Ticket;
import com.example.demo.service.TicketService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public/analytics")
public class AnalyticsExportController {

    private final TicketService ticketService;

    public AnalyticsExportController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping("/tickets")
    public List<Ticket> exportTickets() {
        return ticketService.getAllTickets();
    }

    @GetMapping("/engineers")
    public List<Engineer> exportEngineers() {
        return ticketService.getAllEngineers();
    }
}
