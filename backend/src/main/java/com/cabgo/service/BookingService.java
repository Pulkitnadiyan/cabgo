package com.cabgo.service;

import com.cabgo.dto.BookingRequestDTO;
import com.cabgo.dto.BookingResponseDTO;
import com.cabgo.dto.ReviewRequestDTO;
import com.cabgo.entity.Booking;
import com.cabgo.entity.BookingStatus;
import com.cabgo.entity.Driver;
import com.cabgo.entity.Review;
import com.cabgo.entity.User;
import com.cabgo.exception.BookingNotFoundException;
import com.cabgo.exception.DriverNotAvailableException;
import com.cabgo.exception.ResourceNotFoundException;
import com.cabgo.repository.BookingRepository;
import com.cabgo.repository.DriverRepository;
import com.cabgo.repository.ReviewRepository;
import com.cabgo.repository.UserRepository;
import com.cabgo.util.DtoMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final ReviewRepository reviewRepository;

    public BookingService(BookingRepository bookingRepository,
                          UserRepository userRepository,
                          DriverRepository driverRepository,
                          ReviewRepository reviewRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional
    public BookingResponseDTO createBooking(String customerEmail, BookingRequestDTO dto) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with email: " + customerEmail));

        Driver driver;
        if (dto.getDriverId() != null) {
            driver = driverRepository.findById(dto.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + dto.getDriverId()));
            if (!driver.isAvailable()) {
                throw new DriverNotAvailableException("Selected driver is currently unavailable");
            }
        } else {
            // Find first available driver sorted by rating desc
            List<Driver> availableDrivers = driverRepository.findByAvailableTrueOrderByRatingDesc();
            if (availableDrivers.isEmpty()) {
                throw new DriverNotAvailableException("No available drivers at the moment");
            }
            driver = availableDrivers.get(0);
        }

        // Auto-assign and set driver as unavailable for other bookings
        driver.setAvailable(false);
        driverRepository.save(driver);

        double fare = dto.getDistance() * 15.0; // Flat rate of 15.0 per km

        Booking booking = Booking.builder()
                .pickupLocation(dto.getPickupLocation())
                .dropLocation(dto.getDropLocation())
                .distance(dto.getDistance())
                .fare(fare)
                .bookingStatus(BookingStatus.PENDING)
                .customer(customer)
                .driver(driver)
                .build();

        Booking saved = bookingRepository.save(booking);
        return DtoMapper.toBookingResponseDTO(saved);
    }

    @Transactional
    public BookingResponseDTO acceptBooking(Long bookingId, String driverEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + bookingId));

        if (!booking.getDriver().getEmail().equals(driverEmail)) {
            throw new IllegalArgumentException("This booking is assigned to a different driver");
        }

        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new IllegalArgumentException("Booking cannot be accepted from status: " + booking.getBookingStatus());
        }

        booking.setBookingStatus(BookingStatus.ACCEPTED);
        Booking updated = bookingRepository.save(booking);
        return DtoMapper.toBookingResponseDTO(updated);
    }

    @Transactional
    public BookingResponseDTO startBooking(Long bookingId, String driverEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + bookingId));

        if (!booking.getDriver().getEmail().equals(driverEmail)) {
            throw new IllegalArgumentException("This booking is assigned to a different driver");
        }

        if (booking.getBookingStatus() != BookingStatus.ACCEPTED) {
            throw new IllegalArgumentException("Booking cannot be started from status: " + booking.getBookingStatus());
        }

        booking.setBookingStatus(BookingStatus.ONGOING);
        Booking updated = bookingRepository.save(booking);
        return DtoMapper.toBookingResponseDTO(updated);
    }

    @Transactional
    public BookingResponseDTO completeBooking(Long bookingId, String driverEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + bookingId));

        if (!booking.getDriver().getEmail().equals(driverEmail)) {
            throw new IllegalArgumentException("This booking is assigned to a different driver");
        }

        if (booking.getBookingStatus() != BookingStatus.ONGOING && booking.getBookingStatus() != BookingStatus.ACCEPTED) {
            throw new IllegalArgumentException("Booking cannot be completed from status: " + booking.getBookingStatus());
        }

        booking.setBookingStatus(BookingStatus.COMPLETED);
        
        // Make driver available again
        Driver driver = booking.getDriver();
        driver.setAvailable(true);
        driverRepository.save(driver);

        Booking updated = bookingRepository.save(booking);
        return DtoMapper.toBookingResponseDTO(updated);
    }

    @Transactional
    public BookingResponseDTO cancelBooking(Long bookingId, String email) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + bookingId));

        // Allow cancellation by customer or driver
        boolean isCustomer = booking.getCustomer().getEmail().equals(email);
        boolean isDriver = booking.getDriver() != null && booking.getDriver().getEmail().equals(email);

        if (!isCustomer && !isDriver) {
            throw new IllegalArgumentException("Unauthorized to cancel this booking");
        }

        if (booking.getBookingStatus() == BookingStatus.COMPLETED || booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new IllegalArgumentException("Cannot cancel a completed or already cancelled booking");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);

        // Make driver available again
        if (booking.getDriver() != null) {
            Driver driver = booking.getDriver();
            driver.setAvailable(true);
            driverRepository.save(driver);
        }

        Booking updated = bookingRepository.save(booking);
        return DtoMapper.toBookingResponseDTO(updated);
    }

    @Transactional
    public BookingResponseDTO submitReview(Long bookingId, String customerEmail, ReviewRequestDTO dto) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + bookingId));

        if (!booking.getCustomer().getEmail().equals(customerEmail)) {
            throw new IllegalArgumentException("Only the customer of this ride can review it");
        }

        if (booking.getBookingStatus() != BookingStatus.COMPLETED) {
            throw new IllegalArgumentException("Reviews can only be submitted for COMPLETED rides");
        }

        if (booking.getReview() != null) {
            throw new IllegalArgumentException("This booking has already been reviewed");
        }

        Review review = Review.builder()
                .rating(dto.getRating())
                .comment(dto.getComment())
                .booking(booking)
                .build();

        reviewRepository.save(review);
        booking.setReview(review);
        Booking updatedBooking = bookingRepository.save(booking);

        // Dynamically recalculate Driver rating
        Driver driver = booking.getDriver();
        if (driver != null) {
            // Find all completed bookings for this driver that have a review
            List<Booking> driverBookings = bookingRepository.findByDriverIdOrderByIdDesc(driver.getId());
            double sum = 0;
            int count = 0;
            for (Booking b : driverBookings) {
                if (b.getReview() != null) {
                    sum += b.getReview().getRating();
                    count++;
                }
            }
            if (count > 0) {
                driver.setRating(sum / count);
                driverRepository.save(driver);
            }
        }

        return DtoMapper.toBookingResponseDTO(updatedBooking);
    }

    public Page<BookingResponseDTO> getCustomerBookings(String customerEmail, int page, int size, String sortBy) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with email: " + customerEmail));

        Sort sort = Sort.by(Sort.Direction.DESC, sortBy != null ? sortBy : "id");
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return bookingRepository.findByCustomerId(customer.getId(), pageable)
                .map(DtoMapper::toBookingResponseDTO);
    }

    public Page<BookingResponseDTO> getDriverBookings(String driverEmail, int page, int size, String sortBy) {
        Driver driver = driverRepository.findByEmail(driverEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + driverEmail));

        Sort sort = Sort.by(Sort.Direction.DESC, sortBy != null ? sortBy : "id");
        Pageable pageable = PageRequest.of(page, size, sort);

        return bookingRepository.findByDriverId(driver.getId(), pageable)
                .map(DtoMapper::toBookingResponseDTO);
    }

    public List<BookingResponseDTO> getCustomerBookingsList(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with email: " + customerEmail));
        return bookingRepository.findByCustomerIdOrderByIdDesc(customer.getId()).stream()
                .map(DtoMapper::toBookingResponseDTO)
                .toList();
    }

    public List<BookingResponseDTO> getDriverBookingsList(String driverEmail) {
        Driver driver = driverRepository.findByEmail(driverEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + driverEmail));
        return bookingRepository.findByDriverIdOrderByIdDesc(driver.getId()).stream()
                .map(DtoMapper::toBookingResponseDTO)
                .toList();
    }
}
