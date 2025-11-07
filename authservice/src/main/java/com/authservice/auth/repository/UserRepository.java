package com.authservice.auth.repository;

import com.authservice.auth.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    User findByUsername(String username);

    boolean existsByUsername(String username);

    Optional<User> findByEmail(String email);
   
    Optional<User> findByResetToken(String token);

    boolean existsByEmail(String email);

}

