package com.tripmate.invitation.service;

import com.tripmate.invitation.dto.InvitationResponse;
import com.tripmate.invitation.entity.InvitationStatus;
import com.tripmate.invitation.entity.TripInvitation;
import com.tripmate.invitation.repository.TripInvitationRepository;
import com.tripmate.notification.service.TripNotificationService;
import com.tripmate.trip.entity.Trip;
import com.tripmate.trip.entity.TripMemberRole;
import com.tripmate.trip.repository.TripMemberRepository;
import com.tripmate.trip.repository.TripRepository;
import com.tripmate.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TripInvitationServiceTest {
    @Mock
    private TripInvitationRepository invitationRepository;

    @Mock
    private TripRepository tripRepository;

    @Mock
    private TripMemberRepository tripMemberRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private InvitationEmailService emailService;

    @Mock
    private TripNotificationService notificationService;

    @InjectMocks
    private TripInvitationService invitationService;

    @Test
    void lookupInvitationReturnsDetailsForValidToken(){
        TripInvitation invitation = createInvitation(InvitationStatus.PENDING, LocalDateTime.now().plusHours(1));
        when(invitationRepository.findByTokenHash(anyString())).thenReturn(Optional.of(invitation));

        InvitationResponse response = invitationService.lookupInvitation("raw-token");

        assertThat(response.tripId()).isEqualTo(15L);
        assertThat(response.inviteeEmail()).isEqualTo("invitee@example.com");
        assertThat(response.proposedRole()).isEqualTo(TripMemberRole.EDITOR);
        assertThat(response.status()).isEqualTo(InvitationStatus.PENDING);
    }

    @Test
    void lookupInvitationReturnsGoneForExpiredPendingToken(){
        TripInvitation invitation = createInvitation(InvitationStatus.PENDING, LocalDateTime.now().minusMinutes(1));
        when(invitationRepository.findByTokenHash(anyString())).thenReturn(Optional.of(invitation));

        assertThatThrownBy(() -> invitationService.lookupInvitation("raw-token"))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(exception -> assertThat(((ResponseStatusException) exception).getStatusCode())
                        .isEqualTo(HttpStatus.GONE));
    }

    @Test
    void lookupInvitationReturnsNotFoundForInvalidToken(){
        when(invitationRepository.findByTokenHash(anyString())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> invitationService.lookupInvitation("invalid-token"))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(exception -> assertThat(((ResponseStatusException) exception).getStatusCode())
                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    private TripInvitation createInvitation(InvitationStatus status, LocalDateTime expiresAt){
        Trip trip = new Trip();
        trip.setId(15L);
        TripInvitation invitation = new TripInvitation();
        invitation.setId(8L);
        invitation.setTrip(trip);
        invitation.setInviteeEmail("invitee@example.com");
        invitation.setProposedRole(TripMemberRole.EDITOR);
        invitation.setStatus(status);
        invitation.setExpiresAt(expiresAt);
        return invitation;
    }
}