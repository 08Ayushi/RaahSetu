package com.raahsetu.controller;

import com.raahsetu.dto.ApiResponse;
import com.raahsetu.dto.request.StopRequest;
import com.raahsetu.dto.response.StopResponse;
import com.raahsetu.service.StopService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class StopController {

    private final StopService stopService;

    // ================================================
    // PUBLIC ENDPOINTS — no token needed
    // ================================================

    /**
     * GET /api/stops
     * Get all stops
     */
    @GetMapping("/api/stops")
    public ResponseEntity<ApiResponse<List<StopResponse>>> getAllStops() {
        List<StopResponse> stops = stopService.getAllStops();
        return ResponseEntity.ok(ApiResponse.success("Stops fetched successfully", stops));
    }

    /**
     * GET /api/stops/{id}
     * Get a single stop by ID
     */
    @GetMapping("/api/stops/{id}")
    public ResponseEntity<ApiResponse<StopResponse>> getStopById(@PathVariable Long id) {
        StopResponse stop = stopService.getStopById(id);
        return ResponseEntity.ok(ApiResponse.success("Stop fetched successfully", stop));
    }

    /**
     * GET /api/stops/search?keyword=paldi
     * Search stops by name
     */
    @GetMapping("/api/stops/search")
    public ResponseEntity<ApiResponse<List<StopResponse>>> searchStops(
            @RequestParam String keyword
    ) {
        List<StopResponse> stops = stopService.searchStops(keyword);
        return ResponseEntity.ok(ApiResponse.success("Search results fetched", stops));
    }

    /**
     * GET /api/stops/nearby?lat=23.03&lng=72.58&radius=1.5
     * Get nearby stops based on GPS coordinates
     */
    @GetMapping("/api/stops/nearby")
    public ResponseEntity<ApiResponse<List<StopResponse>>> getNearbyStops(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(required = false) Double radius
    ) {
        List<StopResponse> stops = stopService.getNearbyStops(lat, lng, radius);
        return ResponseEntity.ok(ApiResponse.success("Nearby stops fetched", stops));
    }

    // ================================================
    // ADMIN ENDPOINTS — ADMIN role required
    // ================================================

    /**
     * POST /api/admin/stops
     * Add a new stop
     */
    @PostMapping("/api/admin/stops")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StopResponse>> addStop(
            @Valid @RequestBody StopRequest request
    ) {
        StopResponse stop = stopService.addStop(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Stop added successfully", stop));
    }

    /**
     * PUT /api/admin/stops/{id}
     * Update an existing stop
     */
    @PutMapping("/api/admin/stops/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StopResponse>> updateStop(
            @PathVariable Long id,
            @Valid @RequestBody StopRequest request
    ) {
        StopResponse stop = stopService.updateStop(id, request);
        return ResponseEntity.ok(ApiResponse.success("Stop updated successfully", stop));
    }

    /**
     * DELETE /api/admin/stops/{id}
     * Delete a stop
     */
    @DeleteMapping("/api/admin/stops/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteStop(@PathVariable Long id) {
        stopService.deleteStop(id);
        return ResponseEntity.ok(ApiResponse.success("Stop deleted successfully", null));
    }
}
