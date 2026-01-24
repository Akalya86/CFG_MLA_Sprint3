package com.authservice.auth.controller;

import com.authservice.auth.model.Profile;
import com.authservice.auth.model.User;
import com.authservice.auth.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.Optional;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "*")
public class ProfileController {

    private final UserRepository userRepository;

    public ProfileController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Get the profile for a given user.
     * Returns only the Profile object instead of the entire User.
     */
    @GetMapping("/{userId}")
    public ResponseEntity<User> getProfile(@PathVariable String userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found with id: " + userId));
    
        return ResponseEntity.ok(user);
    }

    /**
     * Update the profile for a given user.
     * Accepts a Profile object in the request body and saves it to the User.
     */
    @PutMapping("/{userId}")
    public ResponseEntity<Profile> updateProfile(@PathVariable String userId, @RequestBody Profile profile) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found with id: " + userId));

        // Update the embedded Profile object
        profile.calculateBMI();
        user.setProfile(profile);
        user.setProfileCompleted(true);

        userRepository.save(user);

        return ResponseEntity.ok(user.getProfile());
    }
}