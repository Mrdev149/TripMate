package com.tripmate.user.service;

import com.tripmate.user.dto.UserResponse;
import com.tripmate.user.entity.AccountStatus;
import com.tripmate.user.entity.Role;
import com.tripmate.user.entity.User;
import com.tripmate.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void getCurrentUserReturnsProfileIncludingRole(){
        User user = new User();
        user.setId(42L);
        user.setFullName("Trip Member");
        user.setEmail("member@example.com");
        user.setRole(Role.ADMIN);
        user.setStatus(AccountStatus.ACTIVE);
        when(userRepository.findByEmail("member@example.com")).thenReturn(Optional.of(user));

        UserResponse response = userService.getCurrentUser("member@example.com");

        assertThat(response).isEqualTo(new UserResponse(
                42L,
                "Trip Member",
                "member@example.com",
                Role.ADMIN,
                AccountStatus.ACTIVE
        ));
        verify(userRepository).findByEmail("member@example.com");
    }

    @Test
    void getCurrentUserReturnsNotFoundWhenAccountDoesNotExist(){
        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getCurrentUser("missing@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(exception -> assertThat(((ResponseStatusException) exception).getStatusCode())
                        .isEqualTo(HttpStatus.NOT_FOUND));
    }
}