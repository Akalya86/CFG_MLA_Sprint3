package com.authservice.auth.service;

import com.authservice.auth.dto.LoginResponse;
import com.authservice.auth.model.User;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SessionService {
    private static final long SESSION_TIMEOUT_MS = Duration.ofHours(1).toMillis();

    private final ConcurrentHashMap<String, SessionRecord> sessions = new ConcurrentHashMap<>();

    public String createSession(User user) {
        String sessionId = UUID.randomUUID().toString();
        long now = System.currentTimeMillis();

        SessionRecord record = new SessionRecord();
        record.userId = user.getId();
        record.username = user.getUsername();
        record.email = user.getEmail();
        record.lastActivityAt = now;
        record.expiresAt = now + SESSION_TIMEOUT_MS;

        sessions.put(sessionId, record);
        return sessionId;
    }

    public LoginResponse validateAndTouchSession(String sessionId) {
        SessionRecord record = sessions.get(sessionId);
        if (record == null) {
            return null;
        }

        long now = System.currentTimeMillis();

        if (isExpired(record, now)) {
            sessions.remove(sessionId);
            return null;
        }

        record.lastActivityAt = now;
        record.expiresAt = now + SESSION_TIMEOUT_MS;
        return new LoginResponse(record.userId, record.username, record.email);
    }

    public void invalidate(String sessionId) {
        if (sessionId != null && !sessionId.isEmpty()) {
            sessions.remove(sessionId);
        }
    }

    private boolean isExpired(SessionRecord record, long now) {
        return now > record.expiresAt || (now - record.lastActivityAt) > SESSION_TIMEOUT_MS;
    }

    private static class SessionRecord {
        private String userId;
        private String username;
        private String email;
        private long lastActivityAt;
        private long expiresAt;
    }
}
