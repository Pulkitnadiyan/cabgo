package com.cabgo.util;

import com.cabgo.dto.BookingResponseDTO;
import com.cabgo.dto.DriverDTO;
import com.cabgo.dto.ReviewResponseDTO;
import com.cabgo.dto.UserDTO;
import com.cabgo.dto.VehicleDTO;
import com.cabgo.entity.Booking;
import com.cabgo.entity.Driver;
import com.cabgo.entity.Review;
import com.cabgo.entity.User;
import com.cabgo.entity.Vehicle;

import java.util.ArrayList;
import java.util.Collections;
import java.util.stream.Collectors;

public class DtoMapper {

    public static UserDTO toUserDTO(User user) {
        if (user == null) return null;
        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole().name())
                .build();
    }

    public static VehicleDTO toVehicleDTO(Vehicle vehicle) {
        if (vehicle == null) return null;
        return VehicleDTO.builder()
                .id(vehicle.getId())
                .vehicleNumber(vehicle.getVehicleNumber())
                .vehicleType(vehicle.getVehicleType())
                .vehicleModel(vehicle.getVehicleModel())
                .driverId(vehicle.getDriver() != null ? vehicle.getDriver().getId() : null)
                .build();
    }

    public static DriverDTO toDriverDTO(Driver driver) {
        if (driver == null) return null;
        return DriverDTO.builder()
                .id(driver.getId())
                .name(driver.getName())
                .email(driver.getEmail())
                .phone(driver.getPhone())
                .licenseNumber(driver.getLicenseNumber())
                .available(driver.isAvailable())
                .rating(driver.getRating())
                .vehicles(driver.getVehicles() != null ? 
                        driver.getVehicles().stream().map(DtoMapper::toVehicleDTO).collect(Collectors.toList()) : 
                        Collections.emptyList())
                .build();
    }

    public static BookingResponseDTO toBookingResponseDTO(Booking booking) {
        if (booking == null) return null;
        BookingResponseDTO.BookingResponseDTOBuilder builder = BookingResponseDTO.builder()
                .id(booking.getId())
                .customerId(booking.getCustomer().getId())
                .customerName(booking.getCustomer().getName())
                .pickupLocation(booking.getPickupLocation())
                .dropLocation(booking.getDropLocation())
                .distance(booking.getDistance())
                .fare(booking.getFare())
                .status(booking.getBookingStatus().name());

        if (booking.getDriver() != null) {
            builder.driverId(booking.getDriver().getId());
            builder.driverName(booking.getDriver().getName());
        }

        if (booking.getReview() != null) {
            builder.reviewRating(booking.getReview().getRating());
            builder.reviewComment(booking.getReview().getComment());
        }

        return builder.build();
    }

    public static ReviewResponseDTO toReviewResponseDTO(Review review) {
        if (review == null) return null;
        return ReviewResponseDTO.builder()
                .id(review.getId())
                .rating(review.getRating())
                .comment(review.getComment())
                .bookingId(review.getBooking().getId())
                .build();
    }
}
