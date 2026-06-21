package com.cabgo.security;

import com.cabgo.entity.Driver;
import com.cabgo.entity.User;
import com.cabgo.repository.DriverRepository;
import com.cabgo.repository.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public CustomUserDetailsService(UserRepository userRepository, DriverRepository driverRepository) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Try searching in UserRepository
        var userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            return new org.springframework.security.core.userdetails.User(
                    user.getEmail(),
                    user.getPassword(),
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
            );
        }

        // If not found, search in DriverRepository
        var driverOpt = driverRepository.findByEmail(email);
        if (driverOpt.isPresent()) {
            Driver driver = driverOpt.get();
            return new org.springframework.security.core.userdetails.User(
                    driver.getEmail(),
                    driver.getPassword(),
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_DRIVER"))
            );
        }

        throw new UsernameNotFoundException("User not found with email: " + email);
    }
}
