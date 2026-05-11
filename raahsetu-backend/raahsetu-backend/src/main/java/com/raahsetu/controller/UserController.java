package com.raahsetu.controller;

import com.raahsetu.dto.ApiResponse;
import com.raahsetu.dto.request.ChangePasswordRequest;
import com.raahsetu.dto.request.SavedRouteRequest;
import com.raahsetu.dto.request.UpdateProfileRequest;
import com.raahsetu.dto.response.ProfileResponse;
import com.raahsetu.dto.response.SavedRouteResponse;
import com.raahsetu.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // ================================================
    // PROFILE ENDPOINTS
    // All require valid JWT token
    // ================================================

    /**
     * GET /api/user/profile
     * Get logged-in user's profile info
     */
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<ProfileResponse>> getProfile(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        ProfileResponse profile = userService.getProfile(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Profile fetched successfully", profile));
    }

    /**
     * PUT /api/user/profile
     * Update logged-in user's name
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<ProfileResponse>> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        ProfileResponse profile = userService.updateProfile(
                userDetails.getUsername(), request
        );
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", profile));
    }

    /**
     * PUT /api/user/change-password
     * Change logged-in user's password
     */
    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        userService.changePassword(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", null));
    }

    // ================================================
    // SAVED ROUTES ENDPOINTS
    // ================================================

    /**
     * GET /api/user/saved-routes
     * Get all saved routes for logged-in user
     */
    @GetMapping("/saved-routes")
    public ResponseEntity<ApiResponse<List<SavedRouteResponse>>> getSavedRoutes(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<SavedRouteResponse> routes = userService.getSavedRoutes(
                userDetails.getUsername()
        );
        return ResponseEntity.ok(ApiResponse.success("Saved routes fetched", routes));
    }

    /**
     * POST /api/user/saved-routes
     * Save a route to favourites
     *
     * Body:
     * {
     *   "sourceStopId": 1,
     *   "destStopId": 7,
     *   "label": "Home to College"   ← optional
     * }
     */
    @PostMapping("/saved-routes")
    public ResponseEntity<ApiResponse<SavedRouteResponse>> saveRoute(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody SavedRouteRequest request
    ) {
        SavedRouteResponse saved = userService.saveRoute(
                userDetails.getUsername(), request
        );
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Route saved successfully", saved));
    }

    /**
     * DELETE /api/user/saved-routes/{id}
     * Delete a saved route (only owner can delete)
     */
    @DeleteMapping("/saved-routes/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSavedRoute(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        userService.deleteSavedRoute(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Saved route deleted", null));
    }
}
