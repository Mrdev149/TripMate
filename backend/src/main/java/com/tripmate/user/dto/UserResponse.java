package com.tripmate.user.dto;

import com.tripmate.user.entity.AccountStatus;
import com.tripmate.user.entity.Role;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        AccountStatus status
) {
}
