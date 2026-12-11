package com.tripmate.invitation.repository;

import com.tripmate.invitation.entity.InvitationStatus;
import com.tripmate.invitation.entity.TripInvitation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TripInvitationRepository extends JpaRepository<TripInvitation,Long> {
    List<TripInvitation> findByInviteeEmailIgnoreCase(String inviteeEmail);
    List<TripInvitation> findByTripId(Long tripId);
    Optional<TripInvitation> findByIdAndInviteeEmailIgnoreCase(Long id, String inviteeEmail);
    Optional<TripInvitation>findByTokenHash(String tokenHash);
    boolean existsByTrip_IdAndInviteeEmailIgnoreCaseAndStatus(Long tripId,
                                                              String inviteeEmail, InvitationStatus status);
}
