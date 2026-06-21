package com.cabgo.controller;

import com.cabgo.dto.DriverResponseDTO;
import com.cabgo.dto.VehicleDTO;
import com.cabgo.service.AdminService;
import com.cabgo.service.DriverService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/drivers")
public class DriverController {

    private final DriverService driverService;
    private final AdminService adminService;

    public DriverController(DriverService driverService, AdminService adminService) {
        this.driverService = driverService;
        this.adminService = adminService;
    }

    @GetMapping("/profile")
    public ResponseEntity<DriverResponseDTO> getProfile(Authentication authentication) {
        String email = authentication.getName();
        DriverResponseDTO profile = driverService.getProfile(email);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<DriverResponseDTO> updateProfile(Authentication authentication,
            @RequestBody DriverResponseDTO dto) {
        String email = authentication.getName();
        DriverResponseDTO updated = driverService.updateProfile(email, dto);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/vehicles")
    public ResponseEntity<VehicleDTO> addVehicle(Authentication authentication, @RequestBody VehicleDTO dto) {
        String email = authentication.getName();
        VehicleDTO saved = driverService.addVehicle(email, dto);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @GetMapping("/vehicles")
    public ResponseEntity<List<VehicleDTO>> getVehicles(Authentication authentication) {
        String email = authentication.getName();
        List<VehicleDTO> vehicles = driverService.getVehicles(email);
        return ResponseEntity.ok(vehicles);
    }

    // GET /drivers?sortBy=rating
    @GetMapping
    public ResponseEntity<List<DriverResponseDTO>> getAllDrivers(
            @RequestParam(required = false, defaultValue = "rating") String sortBy) {
        List<DriverResponseDTO> drivers = adminService.getAllDrivers(sortBy);
        return ResponseEntity.ok(drivers);
    }

    @DeleteMapping("/profile")
    public ResponseEntity<Void> deleteVehicle(Authentication authentication) {
        String email = authentication.getName();
        driverService.deleteVehicle(email);
        return ResponseEntity.noContent().build();
    }
}