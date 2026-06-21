package com.cabgo.repository;

import com.cabgo.entity.Booking;
import com.cabgo.entity.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Page<Booking> findByCustomerId(Long customerId, Pageable pageable);
    Page<Booking> findByDriverId(Long driverId, Pageable pageable);
    List<Booking> findByDriverIdAndBookingStatus(Long driverId, BookingStatus bookingStatus);
    List<Booking> findByCustomerIdOrderByIdDesc(Long customerId);
    List<Booking> findByDriverIdOrderByIdDesc(Long driverId);
}
