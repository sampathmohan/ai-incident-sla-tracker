package com.example.demo.dto;

public record AuthResponse(
    String token,
    String name,
    String email,
    String role,
    String department
) {}
