package com.authservice.auth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "users")
public class User {

    @Id
    private String id;
    private String username;
    private String password;
    private String resetToken;
    private LocalDateTime resetTokenExpiry;
    private String email;

// Getters and setters

    public User() {
    }

    public User(String username, String password) {
        this.username = username;
        this.password = password;
    }


    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getEmail() {
         return email; 
    }

    public void setEmail(String email) {
         this.email = email;
    }

    public void setResetToken(String token) { this.resetToken = token; }
    public void setResetTokenExpiry(LocalDateTime expiry) { this.resetTokenExpiry = expiry; }

    
}


