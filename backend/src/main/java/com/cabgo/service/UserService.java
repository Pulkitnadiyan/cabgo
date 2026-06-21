package com.cabgo.service;

import com.cabgo.dto.ChangePasswordDTO;
import com.cabgo.dto.UserRequestDto;
import com.cabgo.dto.UserResponseDTO;
import com.cabgo.entity.User;
import com.cabgo.exception.ResourceNotFoundException;
import com.cabgo.repository.UserRepository;
import com.cabgo.util.DtoMapper;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponseDTO getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return DtoMapper.toUserDTO(user);
    }

    @Transactional
    public UserResponseDTO updateProfile(String email, UserRequestDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        user.setName(dto.getName());
        user.setPhone(dto.getPhone());

        // User updated = userRepository.save(user); not needed as transactional handles
        // it well
        return DtoMapper.toUserDTO(user);
    }

    @Transactional
    public void changePassword(
            String email,
            ChangePasswordDTO dto) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found"));

        if (!passwordEncoder.matches(
                dto.getOldPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Old password is incorrect");
        }

        user.setPassword(
                passwordEncoder.encode(
                        dto.getNewPassword()));
    }

    @Transactional // if failed can rollback
    public void deleteProfile(String email) {
        User existing = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        userRepository.delete(existing);
    }
}
