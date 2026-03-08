package com.authservice.auth.dto;

import com.authservice.auth.model.Profile;
import com.authservice.auth.model.User;

public class ProfileResponse {
    private String id;
    private String username;
    private String email;
    private String title;
    private String firstname;
    private String lastname;
    private String gender;
    private boolean profileCompleted;
    private Profile profile;

    public ProfileResponse(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.email = user.getEmail();
        this.title = user.getTitle();
        this.firstname = user.getFirstname();
        this.lastname = user.getLastname();
        this.gender = user.getGender();
        this.profileCompleted = user.isProfileCompleted();
        this.profile = user.getProfile();
    }

    public String getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getTitle() {
        return title;
    }

    public String getFirstname() {
        return firstname;
    }

    public String getLastname() {
        return lastname;
    }

    public String getGender() {
        return gender;
    }

    public boolean isProfileCompleted() {
        return profileCompleted;
    }

    public Profile getProfile() {
        return profile;
    }
}