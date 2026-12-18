package com.example.demo.controller;

import com.example.demo.model.Engineer;
import com.example.demo.model.Ticket;
import com.example.demo.service.TicketService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping("/tickets")
    public Ticket createTicket(@RequestBody Ticket ticket) {
        return ticketService.createTicket(ticket);
    }

    @GetMapping("/tickets")
    public List<Ticket> getAllTickets() {
        return ticketService.getAllTickets();
    }

    @PutMapping("/tickets/{id}/resolve")
    public Ticket resolveTicket(@PathVariable String id) {
        return ticketService.resolveTicket(id);
    }

    @GetMapping("/engineers")
    public List<Engineer> getAllEngineers() {
        return ticketService.getAllEngineers();
    }
}
