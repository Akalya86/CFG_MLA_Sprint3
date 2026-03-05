package com.authservice.auth.dto;

public class SignupResponse {
    private String message;
    private String id;
    private String username;
    private String email;

    public SignupResponse(String message, String id, String username, String email) {
        this.message = message;
        this.id = id;
        this.username = username;
        this.email = email;
    }

    public String getMessage() { return message; }
    public String getId() { return id; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
}