package com.expensemate.service;

import java.util.Locale;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expensemate.dto.AuthResponse;
import com.expensemate.dto.LoginRequest;
import com.expensemate.dto.RegisterRequest;
import com.expensemate.entity.User;
import com.expensemate.exception.ConflictException;
import com.expensemate.exception.ResourceNotFoundException;
import com.expensemate.repository.UserRepository;
import com.expensemate.security.JwtUtil;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    // Registers the user and logs them in straight away (returns a token)
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalize(request.email());

        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Email is already registered");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));

        User saved = userRepository.save(user);

        return AuthResponse.of(jwtUtil.generateToken(saved.getEmail()),
                saved.getUserId(), saved.getFullName(), saved.getEmail());
    }

    // Wrong credentials throw BadCredentialsException -> 401 via GlobalExceptionHandler
    public AuthResponse login(LoginRequest request) {
        String email = normalize(request.email());

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return AuthResponse.of(jwtUtil.generateToken(user.getEmail()),
                user.getUserId(), user.getFullName(), user.getEmail());
    }

    // "Test@X.com " and "test@x.com" are the same account
    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}