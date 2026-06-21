package com.cabgo.service;

import com.cabgo.dto.AuthResponseDTO;
import com.cabgo.dto.LoginRequestDTO;
import com.cabgo.dto.RegisterRequestDTO;
import com.cabgo.dto.UserResponseDTO;
import com.cabgo.entity.Driver;
import com.cabgo.entity.Role;
import com.cabgo.entity.User;
import com.cabgo.exception.UserAlreadyExistsException;
import com.cabgo.repository.DriverRepository;
import com.cabgo.repository.UserRepository;
import com.cabgo.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
            DriverRepository driverRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public UserResponseDTO register(RegisterRequestDTO dto) {
        // Check email uniqueness across both tables
        if (userRepository.existsByEmail(dto.getEmail()) || driverRepository.existsByEmail(dto.getEmail())) {
            throw new UserAlreadyExistsException("Email already registered: " + dto.getEmail());
        }

        Role role;
        try {
            role = Role.valueOf(dto.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid role. Role must be CUSTOMER, DRIVER, or ADMIN");
        }

        if (role == Role.DRIVER) {
            if (dto.getLicenseNumber() == null || dto.getLicenseNumber().isBlank()) {
                throw new IllegalArgumentException("License number is required for drivers");
            }
            Driver driver = Driver.builder()
                    .name(dto.getName())
                    .email(dto.getEmail())
                    .password(passwordEncoder.encode(dto.getPassword()))
                    .phone(dto.getPhone())
                    .licenseNumber(dto.getLicenseNumber())
                    .available(true)
                    .rating(5.0)
                    .build();
            Driver savedDriver = driverRepository.save(driver);
            return UserResponseDTO.builder()
                    .id(savedDriver.getId())
                    .name(savedDriver.getName())
                    .email(savedDriver.getEmail())
                    .phone(savedDriver.getPhone())
                    .role("DRIVER")
                    .build();
        } else {
            User user = User.builder()
                    .name(dto.getName())
                    .email(dto.getEmail())
                    .password(passwordEncoder.encode(dto.getPassword()))
                    .phone(dto.getPhone())
                    .role(role)
                    .build();
            User savedUser = userRepository.save(user);
            return UserResponseDTO.builder()
                    .id(savedUser.getId())
                    .name(savedUser.getName())
                    .email(savedUser.getEmail())
                    .phone(savedUser.getPhone())
                    .role(savedUser.getRole().name())
                    .build();
        }
    }

    public AuthResponseDTO login(LoginRequestDTO dto) {
        // 1. Search User table
        var userOpt = userRepository.findByEmail(dto.getEmail());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
                throw new IllegalArgumentException("Invalid credentials");
            }
            String token = jwtUtil.generateToken(user.getEmail(), "ROLE_" + user.getRole().name());
            return AuthResponseDTO.builder()
                    .token(token)
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .role(user.getRole().name())
                    .build();
        }

        // 2. Search Driver table
        var driverOpt = driverRepository.findByEmail(dto.getEmail());
        if (driverOpt.isPresent()) {
            Driver driver = driverOpt.get();
            if (!passwordEncoder.matches(dto.getPassword(), driver.getPassword())) {
                throw new IllegalArgumentException("Invalid credentials");
            }
            String token = jwtUtil.generateToken(driver.getEmail(), "ROLE_DRIVER");
            return AuthResponseDTO.builder()
                    .token(token)
                    .id(driver.getId())
                    .name(driver.getName())
                    .email(driver.getEmail())
                    .role("DRIVER")
                    .build();
        }

        throw new IllegalArgumentException("Invalid credentials");
    }
}
