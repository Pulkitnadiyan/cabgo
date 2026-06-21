package com.cabgo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponseDTO {
    private Long id;
    private Long customerId;
    private String customerName;
    private Long driverId;
    private String driverName;
    private String pickupLocation;
    private String dropLocation;
    private Double distance;
    private Double fare;
    private String status;
    private Integer reviewRating;
    private String reviewComment;
}
