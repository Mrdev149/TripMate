package com.tripmate.trip.dto;

import com.tripmate.trip.entity.TripMemberRole;
import jakarta.validation.constraints.NotNull;

public record UpdateMemberRoleRequest(

        @NotNull(message = "Member role is required")
        TripMemberRole role
) {
}
