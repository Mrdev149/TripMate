package com.tripmate.expense.controller;

import com.tripmate.expense.dto.CreateExpenseRequest;

import com.tripmate.expense.dto.MemberBalanceResponse;
import com.tripmate.expense.service.BalanceService;
import com.tripmate.expense.service.ExpenseService;
import com.tripmate.settlement.service.SettlementService;
import com.tripmate.trip.repository.TripMemberRepository;
import com.tripmate.user.entity.User;
import com.tripmate.user.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/trips/{tripId}")
public class ExpenseController {
    private final ExpenseService expenseService;
    private final SettlementService settlementService;
    private final BalanceService balanceService;
    private final UserRepository userRepository;
    private final TripMemberRepository tripMemberRepository;

    @PostMapping("/expenses")
    public ResponseEntity<Void> createExpense(
            @PathVariable Long tripId,
            @Valid @RequestBody CreateExpenseRequest request,
            Authentication authentication
            ){
        User currentUser = getCurrentUser(authentication);
        expenseService.createExpense(tripId, currentUser.getId(),request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/balances")
    public ResponseEntity<List<MemberBalanceResponse>> getBalances(
            @PathVariable Long tripId,
            Authentication authentication
    ){
        User currentUser = getCurrentUser(authentication);
        if (!tripMemberRepository.existsByTrip_IdAndUser_Id(tripId,currentUser.getId())){
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(balanceService.getBalances(tripId));
    }


    private User getCurrentUser(Authentication authentication){
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(()->
                        new IllegalArgumentException("Authenticated user not found"));
    }
}
