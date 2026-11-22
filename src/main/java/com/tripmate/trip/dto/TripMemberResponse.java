package com.tripmate.trip.dto;

import com.tripmate.trip.entity.TripMemberRole;

import java.time.LocalDateTime;

public record TripMemberResponse (

        Long userId,
        String  fullName,
        String email,
        TripMemberRole role,
        LocalDateTime joinedAt
) {
}
