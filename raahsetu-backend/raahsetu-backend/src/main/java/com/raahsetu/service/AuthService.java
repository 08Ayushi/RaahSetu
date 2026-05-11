package com.raahsetu.service;

import com.raahsetu.dto.response.AuthResponse;
import com.raahsetu.dto.request.LoginRequest;
import com.raahsetu.dto.request.RegisterRequest;
import com.raahsetu.entity.User;
import com.raahsetu.enums.Role;
import com.raahsetu.repository.UserRepository;
import com.raahsetu.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    // -----------------------------------------------
    // Register new user
    // -----------------------------------------------
    public AuthResponse register(RegisterRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new RuntimeException("This email is already registered. Please login.");
        }

        String normalizedPhone = request.getPhone().trim();
        if (userRepository.existsByPhone(normalizedPhone)) {
            throw new RuntimeException("This phone number is already registered.");
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(request.getEmail().trim().toLowerCase())
                .phone(normalizedPhone)
                .gender(request.getGender())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .build();

        userRepository.save(user);

        String jwtToken = jwtService.generateToken(user);

        log.info("User registered successfully: {}", user.getEmail());

        return AuthResponse.builder()
                .token(jwtToken)
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .message("Registration successful! Welcome to Raahsetu.")
                .build();
    }

    // -----------------------------------------------
    // Login existing user
    // -----------------------------------------------
    public AuthResponse login(LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        // This will throw BadCredentialsException if email/password wrong
        String email = request.getEmail().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String jwtToken = jwtService.generateToken(user);

        log.info("User logged in successfully: {}", user.getEmail());

        return AuthResponse.builder()
                .token(jwtToken)
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .message("Login successful! Welcome back, " + user.getName() + ".")
                .build();
    }
}
