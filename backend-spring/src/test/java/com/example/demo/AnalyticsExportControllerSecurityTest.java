package com.example.demo;

import com.example.demo.controller.AnalyticsExportController;
import com.example.demo.controller.TicketController;
import com.example.demo.model.Engineer;
import com.example.demo.model.Ticket;
import com.example.demo.repository.EngineerRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.CustomUserDetailsService;
import com.example.demo.security.JwtAuthenticationFilter;
import com.example.demo.security.JwtService;
import com.example.demo.security.SecurityConfig;
import com.example.demo.service.TicketService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({AnalyticsExportController.class, TicketController.class})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class AnalyticsExportControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TicketService ticketService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @MockitoBean
    private EngineerRepository engineerRepository;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void publicAnalyticsTicketsPermittedWithoutAuth() throws Exception {
        Ticket t = new Ticket();
        t.setId("t1");
        t.setTitle("DB Down");
        t.setPriority("P1");
        t.setCategory("DATABASE");
        when(ticketService.getAllTickets()).thenReturn(List.of(t));

        mockMvc.perform(get("/api/public/analytics/tickets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("t1"))
                .andExpect(jsonPath("$[0].priority").value("P1"));
    }

    @Test
    void publicAnalyticsEngineersPermittedWithoutAuth() throws Exception {
        Engineer e = new Engineer("Vikram Rao", "TIER_2", "DATABASE", 5, 1);
        e.setId("e1");
        when(ticketService.getAllEngineers()).thenReturn(List.of(e));

        mockMvc.perform(get("/api/public/analytics/engineers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Vikram Rao"))
                .andExpect(jsonPath("$[0].tier").value("TIER_2"));
    }

    @Test
    void publicAnalyticsPostRemainsProtected() throws Exception {
        mockMvc.perform(post("/api/public/analytics/tickets"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void protectedEndpointsStillRequireJwt() throws Exception {
        mockMvc.perform(get("/api/tickets")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/engineers")).andExpect(status().isUnauthorized());
    }
}
