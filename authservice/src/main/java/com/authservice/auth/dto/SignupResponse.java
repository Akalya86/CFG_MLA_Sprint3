package com.authservice.auth.dto;

public class SignupResponse {
    private String message;
    private String id;
    private String username;

    public SignupResponse(String message, String id, String username) {
        this.message = message;
        this.id = id;
        this.username = username;
    }

    public String getMessage() { return message; }
    public String getId() { return id; }
    public String getUsername() { return username; }
}