package com.raahsetu.controller;

import com.raahsetu.dto.ApiResponse;
import com.raahsetu.dto.request.RouteRequest;
import com.raahsetu.dto.response.RouteDetailResponse;
import com.raahsetu.dto.response.RouteResponse;
import com.raahsetu.service.RouteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class RouteController {

    private final RouteService routeService;

    // ================================================
    // PUBLIC ENDPOINTS — no token needed
    // ================================================

    /**
     * GET /api/routes
     * Get all active routes (summary list)
     * Optional filter: ?type=BRTS or ?type=AMTS
     */
    @GetMapping("/api/routes")
    public ResponseEntity<ApiResponse<List<RouteResponse>>> getAllRoutes() {
        List<RouteResponse> routes = routeService.getAllRoutes();

        return ResponseEntity.ok(ApiResponse.success("Routes fetched successfully", routes));
    }

    /**
     * GET /api/routes/{id}
     * Get a single route with its full stop list
     */
    @GetMapping("/api/routes/{id}")
    public ResponseEntity<ApiResponse<RouteDetailResponse>> getRouteById(
            @PathVariable Long id
    ) {
        RouteDetailResponse route = routeService.getRouteById(id);
        return ResponseEntity.ok(ApiResponse.success("Route fetched successfully", route));
    }

    /**
     * GET /api/routes/number/{routeNumber}
     * Get route by route number e.g. /api/routes/number/1U
     */
    @GetMapping("/api/routes/number/{routeNumber}")
    public ResponseEntity<ApiResponse<RouteDetailResponse>> getRouteByNumber(
            @PathVariable String routeNumber
    ) {
        RouteDetailResponse route = routeService.getRouteByNumber(routeNumber);
        return ResponseEntity.ok(ApiResponse.success("Route fetched successfully", route));
    }

    /**
     * GET /api/routes/by-stop/{stopId}
     * Get all routes that pass through a specific stop
     */
    @GetMapping("/api/routes/by-stop/{stopId}")
    public ResponseEntity<ApiResponse<List<RouteResponse>>> getRoutesByStop(
            @PathVariable Long stopId
    ) {
        List<RouteResponse> routes = routeService.getRoutesByStop(stopId);
        return ResponseEntity.ok(ApiResponse.success("Routes fetched for stop", routes));
    }

    /**
     * GET /api/routes/search?keyword=naroda
     * Search routes by name or number
     */
    @GetMapping("/api/routes/search")
    public ResponseEntity<ApiResponse<List<RouteResponse>>> searchRoutes(
            @RequestParam String keyword
    ) {
        List<RouteResponse> routes = routeService.searchRoutes(keyword);
        return ResponseEntity.ok(ApiResponse.success("Search results fetched", routes));
    }

    // ================================================
    // ADMIN ENDPOINTS — ADMIN role required
    // ================================================

    /**
     * POST /api/admin/routes
     * Add a new route with stops
     */
    @PostMapping("/api/admin/routes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RouteDetailResponse>> addRoute(
            @Valid @RequestBody RouteRequest request
    ) {
        RouteDetailResponse route = routeService.addRoute(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Route added successfully", route));
    }

    /**
     * PATCH /api/admin/routes/{id}/toggle
     * Toggle route active/inactive status
     */
    @PatchMapping("/api/admin/routes/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RouteResponse>> toggleRouteStatus(
            @PathVariable Long id
    ) {
        RouteResponse route = routeService.toggleRouteStatus(id);
        return ResponseEntity.ok(ApiResponse.success("Route status updated", route));
    }

    /**
     * DELETE /api/admin/routes/{id}
     * Delete a route (also deletes its route_stops via cascade)
     */
    @DeleteMapping("/api/admin/routes/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteRoute(@PathVariable Long id) {
        routeService.deleteRoute(id);
        return ResponseEntity.ok(ApiResponse.success("Route deleted successfully", null));
    }

    /**
     * PUT /api/admin/routes/{id}
     * Update an existing route and its stops
     */
    @PutMapping("/api/admin/routes/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RouteDetailResponse>> updateRoute(
            @PathVariable Long id,
            @Valid @RequestBody RouteRequest request
    ) {
        RouteDetailResponse route = routeService.updateRoute(id, request);
        return ResponseEntity.ok(ApiResponse.success("Route updated successfully", route));
    }
}
