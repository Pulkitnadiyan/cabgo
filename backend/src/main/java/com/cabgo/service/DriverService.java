package com.cabgo.service;

import com.cabgo.dto.DriverResponseDTO;
import com.cabgo.dto.VehicleDTO;
import com.cabgo.entity.Driver;
import com.cabgo.entity.Vehicle;
import com.cabgo.exception.ResourceNotFoundException;
import com.cabgo.repository.DriverRepository;
import com.cabgo.repository.VehicleRepository;
import com.cabgo.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DriverService {

    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;

    public DriverService(DriverRepository driverRepository, VehicleRepository vehicleRepository) {
        this.driverRepository = driverRepository;
        this.vehicleRepository = vehicleRepository;
    }

    public DriverResponseDTO getProfile(String email) {
        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + email));
        return DtoMapper.toDriverDTO(driver);
    }

    @Transactional
    public DriverResponseDTO updateProfile(String email, DriverResponseDTO dto) {
        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + email));

        driver.setName(dto.getName());
        driver.setPhone(dto.getPhone());
        driver.setLicenseNumber(dto.getLicenseNumber());
        driver.setAvailable(dto.isAvailable());

        Driver updated = driverRepository.save(driver);
        return DtoMapper.toDriverDTO(updated);
    }

    @Transactional
    public VehicleDTO addVehicle(String email, VehicleDTO dto) {
        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + email));

        Vehicle vehicle = Vehicle.builder()
                .vehicleNumber(dto.getVehicleNumber())
                .vehicleType(dto.getVehicleType())
                .vehicleModel(dto.getVehicleModel())
                .driver(driver)
                .build();

        Vehicle saved = vehicleRepository.save(vehicle);
        return DtoMapper.toVehicleDTO(saved);
    }

    public List<VehicleDTO> getVehicles(String email) {
        Driver driver = driverRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + email));

        return vehicleRepository.findByDriverId(driver.getId()).stream()
                .map(DtoMapper::toVehicleDTO)

                .collect(Collectors.toList());
    }

    public void DeleteVehicle(String email) {
        Driver existing = driverRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + email));
        driverRepository.delete(existing);
    }

}
