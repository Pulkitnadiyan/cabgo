package com.cabgo.service;

import com.cabgo.dto.BookingResponseDTO;
import com.cabgo.dto.DriverDTO;
import com.cabgo.dto.UserDTO;
import com.cabgo.entity.Booking;
import com.cabgo.entity.BookingStatus;
import com.cabgo.entity.Role;
import com.cabgo.exception.ResourceNotFoundException;
import com.cabgo.repository.BookingRepository;
import com.cabgo.repository.DriverRepository;
import com.cabgo.repository.UserRepository;
import com.cabgo.util.DtoMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final BookingRepository bookingRepository;

    public AdminService(UserRepository userRepository,
                        DriverRepository driverRepository,
                        BookingRepository bookingRepository) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.bookingRepository = bookingRepository;
    }

    public Map<String, Object> getDashboardStatistics() {
        long totalCustomers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.CUSTOMER)
                .count();

        long totalDrivers = driverRepository.count();
        long totalBookings = bookingRepository.count();

        double totalRevenue = bookingRepository.findAll().stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.COMPLETED)
                .mapToDouble(Booking::getFare)
                .sum();

        long activeRides = bookingRepository.findAll().stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.ACCEPTED || b.getBookingStatus() == BookingStatus.ONGOING)
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCustomers", totalCustomers);
        stats.put("totalDrivers", totalDrivers);
        stats.put("totalBookings", totalBookings);
        stats.put("totalRevenue", totalRevenue);
        stats.put("activeRides", activeRides);

        return stats;
    }

    public Page<BookingResponseDTO> getAllBookings(int page, int size, String sortBy) {
        Sort sort = Sort.by(Sort.Direction.DESC, sortBy != null ? sortBy : "id");
        Pageable pageable = PageRequest.of(page, size, sort);
        return bookingRepository.findAll(pageable)
                .map(DtoMapper::toBookingResponseDTO);
    }

    public List<DriverDTO> getAllDrivers(String sortBy) {
        Sort sort = Sort.by(Sort.Direction.DESC, sortBy != null && !sortBy.isBlank() ? sortBy : "rating");
        return driverRepository.findAll(sort).stream()
                .map(DtoMapper::toDriverDTO)
                .collect(Collectors.toList());
    }

    public List<UserDTO> getAllCustomers() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.CUSTOMER)
                .map(DtoMapper::toUserDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteCustomer(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("Customer not found with ID: " + id);
        }
        userRepository.deleteById(id);
    }

    @Transactional
    public void deleteDriver(Long id) {
        if (!driverRepository.existsById(id)) {
            throw new ResourceNotFoundException("Driver not found with ID: " + id);
        }
        driverRepository.deleteById(id);
    }
}
