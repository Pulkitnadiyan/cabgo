package com.cabgo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DriverDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String licenseNumber;
    private boolean available;
    private Double rating;
    private List<VehicleDTO> vehicles;
}
