package com.tripmate.invitation.controller;

import com.tripmate.invitation.dto.InvitationResponse;
import com.tripmate.invitation.service.TripInvitationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/invitations")
public class InvitationLookupController {
    private final TripInvitationService tripInvitationService;

    @GetMapping("/lookup")
    public InvitationResponse lookupInvitation(@RequestParam String token){
        return tripInvitationService.lookupInvitation(token);
    }
}