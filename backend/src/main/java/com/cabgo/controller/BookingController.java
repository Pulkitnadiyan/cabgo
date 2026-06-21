package com.cabgo.controller;

import com.cabgo.dto.BookingRequestDTO;
import com.cabgo.dto.BookingResponseDTO;
import com.cabgo.dto.ReviewRequestDTO;
import com.cabgo.service.AdminService;
import com.cabgo.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final AdminService adminService;

    public BookingController(BookingService bookingService, AdminService adminService) {
        this.bookingService = bookingService;
        this.adminService = adminService;
    }

    @PostMapping
    public ResponseEntity<BookingResponseDTO> createBooking(Authentication authentication,
                                                             @Valid @RequestBody BookingRequestDTO dto) {
        String email = authentication.getName();
        BookingResponseDTO response = bookingService.createBooking(email, dto);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<BookingResponseDTO> acceptBooking(Authentication authentication,
                                                             @PathVariable Long id) {
        String email = authentication.getName();
        BookingResponseDTO response = bookingService.acceptBooking(id, email);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/start")
    public ResponseEntity<BookingResponseDTO> startBooking(Authentication authentication,
                                                            @PathVariable Long id) {
        String email = authentication.getName();
        BookingResponseDTO response = bookingService.startBooking(id, email);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<BookingResponseDTO> completeBooking(Authentication authentication,
                                                               @PathVariable Long id) {
        String email = authentication.getName();
        BookingResponseDTO response = bookingService.completeBooking(id, email);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BookingResponseDTO> cancelBooking(Authentication authentication,
                                                             @PathVariable Long id) {
        String email = authentication.getName();
        BookingResponseDTO response = bookingService.cancelBooking(id, email);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<BookingResponseDTO> submitReview(Authentication authentication,
                                                            @PathVariable Long id,
                                                            @Valid @RequestBody ReviewRequestDTO dto) {
        String email = authentication.getName();
        BookingResponseDTO response = bookingService.submitReview(id, email, dto);
        return ResponseEntity.ok(response);
    }

    // GET /bookings?page=0&size=5&sortBy=id
    @GetMapping
    public ResponseEntity<Page<BookingResponseDTO>> getBookings(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "id") String sortBy) {

        String email = authentication.getName();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));
        boolean isDriver = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_DRIVER"));

        if (isAdmin) {
            Page<BookingResponseDTO> bookings = adminService.getAllBookings(page, size, sortBy);
            return ResponseEntity.ok(bookings);
        } else if (isDriver) {
            Page<BookingResponseDTO> bookings = bookingService.getDriverBookings(email, page, size, sortBy);
            return ResponseEntity.ok(bookings);
        } else {
            Page<BookingResponseDTO> bookings = bookingService.getCustomerBookings(email, page, size, sortBy);
            return ResponseEntity.ok(bookings);
        }
    }

    @GetMapping("/list")
    public ResponseEntity<List<BookingResponseDTO>> getBookingsList(Authentication authentication) {
        String email = authentication.getName();
        boolean isDriver = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_DRIVER"));

        if (isDriver) {
            return ResponseEntity.ok(bookingService.getDriverBookingsList(email));
        } else {
            return ResponseEntity.ok(bookingService.getCustomerBookingsList(email));
        }
    }
}
