package com.authservice.auth.controller;

import com.authservice.auth.model.User;
import com.authservice.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;
import java.time.LocalDateTime;
import org.springframework.mail.javamail.JavaMailSender;
import com.authservice.auth.model.ForgotPasswordRequest;
import java.util.UUID;
import org.springframework.mail.SimpleMailMessage;
import com.authservice.auth.model.ResetPasswordRequest;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.mail.javamail.JavaMailSender;
import javax.mail.internet.MimeMessage;
import javax.mail.MessagingException;
import javax.mail.internet.InternetAddress;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JavaMailSender mailSender;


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
        userRepository.save(user);

        return ResponseEntity.ok("User registered successfully!");
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody User user) {
        User existingUser = userRepository.findByUsername(user.getUsername());

        if (existingUser != null && passwordEncoder.matches(user.getPassword(), existingUser.getPassword())) {
            return ResponseEntity.ok("User authenticated");
        } else {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        System.out.println("Received forgot password request for: " + request.getEmail());
        Optional<User> optionalUser = userRepository.findByEmail(request.getEmail());
        if (!optionalUser.isPresent()) {
            return ResponseEntity.badRequest().body("No user found with that email");
        }

        User user = optionalUser.get();
        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);

        // Send email with reset link
        String resetLink = "http://localhost/reset-password?token=" + token;

        // SimpleMailMessage message = new SimpleMailMessage();
        // message.setTo(user.getEmail());
        // message.setSubject("Password Reset Request");
        // message.setText("Click the link to reset your password: <a>" + resetLink + "</a>");
        // mailSender.send(message);
    try{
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

        helper.setText(htmlMsg, true); // true = enable HTML

        mailSender.send(mimeMessage);
    } catch (MessagingException e) {
        e.printStackTrace();
        throw new RuntimeException("Failed to send email", e);
    }
        return ResponseEntity.ok("Password reset link sent to your email");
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
}



