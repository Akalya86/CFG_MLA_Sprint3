package com.authservice.auth.controller;

import com.authservice.auth.model.User;
import com.authservice.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;
import java.time.LocalDateTime;
import com.authservice.auth.model.ForgotPasswordRequest;
import java.util.UUID;
import com.authservice.auth.model.ResetPasswordRequest;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.mail.javamail.JavaMailSender;
import javax.mail.internet.MimeMessage;
import javax.mail.MessagingException;
import javax.mail.internet.InternetAddress;
import com.authservice.auth.dto.LoginResponse;
import com.authservice.auth.dto.SignupResponse;
import com.authservice.auth.service.SessionService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServletRequest;

import java.time.Duration;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    private static final String SESSION_COOKIE_NAME = "mla_session_id";
    private static final Duration SESSION_COOKIE_MAX_AGE = Duration.ofHours(1);
    private static final String FORGOT_PASSWORD_GENERIC_RESPONSE = "If an account exists, a reset link has been sent.";

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private SessionService sessionService;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        // Validate username
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Username is required");
        }
        if (userRepository.existsByUsername(user.getUsername())) {
            return ResponseEntity.badRequest().body("Username already exists — please log in");
        }

        // Validate email
        if (user.getEmail() == null || !user.getEmail().contains("@")) {
            return ResponseEntity.badRequest().body("Please enter a valid email address");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body("Email already registered — try logging in or resetting your password");
        }

        // Validate password
        if (user.getPassword() == null || user.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body("Password must be at least 6 characters");
        }

        // Encode and save
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRepository.save(user);

        SignupResponse response = new SignupResponse(
            "User registered successfully!",
            savedUser.getId(),
            savedUser.getUsername()
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody User user, HttpServletRequest request) {
        if (!isAllowedHttpScheme(request)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Unsupported request scheme. Only HTTP/HTTPS are allowed.");
        }
        User existingUser = userRepository.findByUsername(user.getUsername());

        if (existingUser != null && passwordEncoder.matches(user.getPassword(), existingUser.getPassword())) {

            String sessionId = sessionService.createSession(existingUser);
            ResponseCookie cookie = createSessionCookie(sessionId, isSecureRequest(request));
            // ✅ Only return id, username, email
            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, cookie.toString())
                    .body(new LoginResponse(
                            existingUser.getId(),
                            existingUser.getUsername()
            ));
        } else {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
    }

    @GetMapping("/session")
    public ResponseEntity<?> getSession(HttpServletRequest request) {
        if (!isAllowedHttpScheme(request)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Unsupported request scheme. Only HTTP/HTTPS are allowed.");
        }

        String sessionId = readCookie(request, SESSION_COOKIE_NAME);
        if (sessionId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("No active session");
        }

        LoginResponse loginResponse = sessionService.validateAndTouchSession(sessionId);
        if (loginResponse == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .header(HttpHeaders.SET_COOKIE, clearSessionCookie(isSecureRequest(request)).toString())
                    .body("Session expired");
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, createSessionCookie(sessionId, isSecureRequest(request)).toString())
                .body(loginResponse);
    }

    @PostMapping("/session/heartbeat")
    public ResponseEntity<?> heartbeat(HttpServletRequest request) {
        if (!isAllowedHttpScheme(request)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Unsupported request scheme. Only HTTP/HTTPS are allowed.");
        }

        String sessionId = readCookie(request, SESSION_COOKIE_NAME);
        if (sessionId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("No active session");
        }

        LoginResponse loginResponse = sessionService.validateAndTouchSession(sessionId);
        if (loginResponse == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .header(HttpHeaders.SET_COOKIE, clearSessionCookie(isSecureRequest(request)).toString())
                    .body("Session expired");
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, createSessionCookie(sessionId, isSecureRequest(request)).toString())
                .body("Session refreshed");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        if (!isAllowedHttpScheme(request)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Unsupported request scheme. Only HTTP/HTTPS are allowed.");
        }

        String sessionId = readCookie(request, SESSION_COOKIE_NAME);
        sessionService.invalidate(sessionId);

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, clearSessionCookie(isSecureRequest(request)).toString())
                .body("Logged out successfully");
    }


    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        Optional<User> optionalUser = userRepository.findByEmail(request.getEmail().trim());
        if (!optionalUser.isPresent()) {
            return ResponseEntity.ok(FORGOT_PASSWORD_GENERIC_RESPONSE);
        }

        User user = optionalUser.get();
        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);

        String resetLink = "http://localhost/reset-password?token=" + token;

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true);

            try {
                helper.setFrom(new InternetAddress("mlafitnessandwellness@gmail.com", "Group 3 MLA Fitness and Wellness"));
            } catch (java.io.UnsupportedEncodingException e) {
                helper.setFrom("monitiwari86@gmail.com");
            }

            helper.setTo(user.getEmail());
            helper.setSubject("Password Reset Request");

            String htmlMsg = "<p>Click the link below to reset your password:</p>"
                    + "<a href=\"" + resetLink + "\">Reset Password</a>";

            helper.setText(htmlMsg, true);

            mailSender.send(mimeMessage);
        } catch (MessagingException e) {
            log.error("Failed to send password reset email", e);
        }

        return ResponseEntity.ok(FORGOT_PASSWORD_GENERIC_RESPONSE);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        Optional<User> userOpt = userRepository.findByResetToken(request.getToken());
        if (!userOpt.isPresent()) {
            return ResponseEntity.badRequest().body("Invalid or expired token");
        }

        // ✅ Validation: password must be at least 6 digits
        if (!request.getNewPassword().matches("\\d{6,}")) {
            return ResponseEntity.badRequest().body("Password must be at least 6 digits.");
        }

        User user = userOpt.get();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null); // Invalidate token
        userRepository.save(user);

        return ResponseEntity.ok("Password reset successful");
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

    private ResponseCookie createSessionCookie(String sessionId, boolean secure) {
        return ResponseCookie.from(SESSION_COOKIE_NAME, sessionId)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Strict")
                .path("/")
                .maxAge(SESSION_COOKIE_MAX_AGE)
                .build();
    }

    private ResponseCookie clearSessionCookie(boolean secure) {
        return ResponseCookie.from(SESSION_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(secure)
                .sameSite("Strict")
                .path("/")
                .maxAge(0)
                .build();
    }

    private boolean isSecureRequest(HttpServletRequest request) {
        return "https".equalsIgnoreCase(getRequestScheme(request));
    }

    private boolean isAllowedHttpScheme(HttpServletRequest request) {
        String scheme = getRequestScheme(request);
        return "http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme);
    }

    private String getRequestScheme(HttpServletRequest request) {
        String forwardedProto = request.getHeader("X-Forwarded-Proto");
        if (forwardedProto != null && !forwardedProto.trim().isEmpty()) {
            return forwardedProto.split(",")[0].trim().toLowerCase();
        }
        return request.getScheme();
    }

}

    