package com.tripmate.invitation.dto;

import com.tripmate.invitation.entity.InvitationStatus;
import com.tripmate.trip.entity.TripMemberRole;

import java.time.LocalDateTime;

public record InvitationResponse(
        Long invitationId,
        Long tripId,
        String inviteeEmail,
        TripMemberRole proposedRole,
        InvitationStatus status,
        LocalDateTime expiresAt

) {
}
