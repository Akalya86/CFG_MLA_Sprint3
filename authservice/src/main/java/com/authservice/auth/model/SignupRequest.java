package com.authservice.auth.model;

import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

public class SignupRequest {
    @NotBlank
    private String userid;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String password;

    // Getters and setters
}