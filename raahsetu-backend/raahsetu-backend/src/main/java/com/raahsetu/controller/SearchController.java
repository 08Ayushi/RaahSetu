package com.raahsetu.controller;

import com.raahsetu.dto.ApiResponse;
import com.raahsetu.dto.request.SearchRequest;
import com.raahsetu.dto.response.SearchResponse;
import com.raahsetu.service.RouteFinderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final RouteFinderService routeFinderService;

    /**
     * POST /api/search
     * Main route finder — takes source + destination stop IDs
     * Returns step-by-step journey instructions + map points
     *
     * Public endpoint — no token needed
     *
     * Request body:
     * {
     *   "sourceStopId": 1,
     *   "destinationStopId": 7
     * }
     */
    @PostMapping
    public ResponseEntity<ApiResponse<SearchResponse>> findRoute(
            @Valid @RequestBody SearchRequest request
    ) {
        SearchResponse result = routeFinderService.findRoute(
                request.getSourceStopId(),
                request.getDestinationStopId()
        );

        return ResponseEntity.ok(ApiResponse.success("Route found successfully", result));
    }

    /**
     * GET /api/search?from=1&to=7
     * Same as POST but via query params — convenient for frontend quick calls
     */
    @GetMapping
    public ResponseEntity<ApiResponse<SearchResponse>> findRouteByParams(
            @RequestParam Long from,
            @RequestParam Long to
    ) {
        SearchResponse result = routeFinderService.findRoute(from, to);
        return ResponseEntity.ok(ApiResponse.success("Route found successfully", result));
    }
}
