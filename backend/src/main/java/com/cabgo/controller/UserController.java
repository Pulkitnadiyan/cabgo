package com.cabgo.controller;

import com.cabgo.dto.ChangePasswordDTO;
import com.cabgo.dto.UserRequestDto;
import com.cabgo.dto.UserResponseDTO;
import com.cabgo.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserResponseDTO> getProfile(Authentication authentication) {
        String email = authentication.getName();
        UserResponseDTO profile = userService.getProfile(email);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponseDTO> updateProfile(Authentication authentication,
            @RequestBody UserRequestDto dto) {
        String email = authentication.getName();
        UserResponseDTO updated = userService.updateProfile(email, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/profile")
    public ResponseEntity<Void> deleteProfile(Authentication authentication) {
        String email = authentication.getName();
        userService.deleteProfile(email);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/profile/password")
    public ResponseEntity<String> updatePassword(Authentication authentication,
            @RequestBody ChangePasswordDTO dto) {
        String email = authentication.getName();
        userService.changePassword(email, dto);
        return ResponseEntity.ok("Password changed successfully");
    }

}
