package com.authservice.auth.controller;

import com.authservice.auth.dto.LoginResponse;
import com.authservice.auth.dto.ProfileResponse;
import com.authservice.auth.model.Profile;
import com.authservice.auth.model.User;
import com.authservice.auth.repository.UserRepository;
import com.authservice.auth.service.SessionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "*")
public class ProfileController {

    private static final String SESSION_COOKIE_NAME = "mla_session_id";

    private final UserRepository userRepository;
    private final SessionService sessionService;

    public ProfileController(UserRepository userRepository, SessionService sessionService) {
        this.userRepository = userRepository;
        this.sessionService = sessionService;
    }

    /**
     * Get the profile for a given user.
     * Returns only the Profile object instead of the entire User.
     */
    @GetMapping("/{userId}")
    public ResponseEntity<?> getProfile(@PathVariable String userId, HttpServletRequest request) {
        LoginResponse sessionUser = validateSession(request);
        if (sessionUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        if (!userId.equals(sessionUser.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found with id: " + userId));

        return ResponseEntity.ok(new ProfileResponse(user));
    }

    /**
     * Update the profile for a given user.
     * Accepts a Profile object in the request body and saves it to the User.
     */
    @PutMapping("/{userId}")
    public ResponseEntity<?> updateProfile(@PathVariable String userId, @RequestBody Profile profile, HttpServletRequest request) {
        LoginResponse sessionUser = validateSession(request);
        if (sessionUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        if (!userId.equals(sessionUser.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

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

    private LoginResponse validateSession(HttpServletRequest request) {
        String sessionId = readCookie(request, SESSION_COOKIE_NAME);
        if (sessionId == null) {
            return null;
        }
        return sessionService.validateAndTouchSession(sessionId);
    }

    private String readCookie(HttpServletRequest request, String cookieName) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }

        for (Cookie cookie : cookies) {
            if (cookieName.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }

        return null;
    }
}