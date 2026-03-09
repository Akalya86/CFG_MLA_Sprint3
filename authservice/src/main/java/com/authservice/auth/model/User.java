package com.authservice.auth.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "users")
public class User {

    @Id
    private String id;
    private String username;
     @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;
     @JsonIgnore
    private String resetToken;
     @JsonIgnore
    private LocalDateTime resetTokenExpiry;
    private String email;
    private String title;
    private String firstname;
    private String lastname;
    private String gender;
    private boolean profileCompleted = false;

    private Profile profile; // nested object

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

    public String getTitle() {
         return title; 
    }

    public void setTitle(String title) {
         this.title = title;
    }

    public String getFirstname() {
         return firstname; 
    }

    public void setFirstname(String firstname) {
         this.firstname = firstname;
    }

    public String getLastname() {
         return lastname; 
    }

    public void setLastname(String lastname) {
         this.lastname = lastname;
    }

    public String getGender() {
         return gender; 
    }

    public void setGender(String gender) {
         this.gender = gender;
    }

    public void setResetToken(String token) { this.resetToken = token; }
    public void setResetTokenExpiry(LocalDateTime expiry) { this.resetTokenExpiry = expiry; }

    public boolean isProfileCompleted() { 
          return profileCompleted; 
    }

    public void setProfileCompleted(boolean profileCompleted) { 
          this.profileCompleted = profileCompleted; 
    }

    public Profile getProfile() { 
          return profile; 
    }

    public void setProfile(Profile profile) { 
          this.profile = profile; 
    }

    
}


