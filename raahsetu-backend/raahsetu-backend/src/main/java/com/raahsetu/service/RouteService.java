package com.raahsetu.service;

import com.raahsetu.dto.request.RouteRequest;
import com.raahsetu.dto.response.RouteDetailResponse;
import com.raahsetu.dto.response.RouteResponse;
import com.raahsetu.entity.Route;
import com.raahsetu.entity.RouteStop;
import com.raahsetu.entity.Stop;
import com.raahsetu.repository.RouteRepository;
import com.raahsetu.repository.RouteStopRepository;
import com.raahsetu.repository.StopRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RouteService {

    private final RouteRepository routeRepository;
    private final StopRepository stopRepository;
    private final RouteStopRepository routeStopRepository;

    // -----------------------------------------------
    // Get all active routes (summary cards)
    // -----------------------------------------------
    public List<RouteResponse> getAllRoutes() {
        log.info("Fetching all active routes");
        return routeRepository.findByIsActiveTrue()
                .stream()
                .map(RouteResponse::from)
                .collect(Collectors.toList());
    }

    // -----------------------------------------------
    // Get single route detail with full stop list
    // -----------------------------------------------
    public RouteDetailResponse getRouteById(Long id) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found with id: " + id));
        return RouteDetailResponse.from(route);
    }

    // -----------------------------------------------
    // Get route by route number (e.g. "1U")
    // -----------------------------------------------
    public RouteDetailResponse getRouteByNumber(String routeNumber) {
        Route route = routeRepository.findByRouteNumberIgnoreCase(routeNumber)
                .orElseThrow(() -> new RuntimeException("Route not found: " + routeNumber));
        return RouteDetailResponse.from(route);
    }

    // -----------------------------------------------
    // Get all routes passing through a specific stop
    // -----------------------------------------------
    public List<RouteResponse> getRoutesByStop(Long stopId) {
        log.info("Fetching routes passing through stop id: {}", stopId);

        // Verify stop exists
        if (!stopRepository.existsById(stopId)) {
            throw new RuntimeException("Stop not found with id: " + stopId);
        }

        return routeRepository.findRoutesByStopId(stopId)
                .stream()
                .map(RouteResponse::from)
                .collect(Collectors.toList());
    }

    // -----------------------------------------------
    // Search routes by name or number keyword
    // -----------------------------------------------
    public List<RouteResponse> searchRoutes(String keyword) {
        log.info("Searching routes with keyword: {}", keyword);
        return routeRepository.searchRoutes(keyword)
                .stream()
                .map(RouteResponse::from)
                .collect(Collectors.toList());
    }

    // -----------------------------------------------
    // Add new route with stops (Admin only)
    // -----------------------------------------------
    @Transactional
    public RouteDetailResponse addRoute(RouteRequest request) {
        log.info("Adding new route: {}", request.getRouteNumber());

        if (request.getStops() == null || request.getStops().size() < 2) {
            throw new RuntimeException("A route must have at least 2 stops");
        }

        // Fetch first and last stop for start/end
        Long firstStopId = request.getStops().get(0).getStopId();
        Long lastStopId  = request.getStops().get(request.getStops().size() - 1).getStopId();

        Stop startStop = stopRepository.findById(firstStopId)
                .orElseThrow(() -> new RuntimeException("Start stop not found: " + firstStopId));
        Stop endStop = stopRepository.findById(lastStopId)
                .orElseThrow(() -> new RuntimeException("End stop not found: " + lastStopId));

        // Save route first
        Route route = Route.builder()
                .routeNumber(request.getRouteNumber())
                .routeName(request.getRouteName())
                .startStop(startStop)
                .endStop(endStop)
                .totalStops(request.getStops().size())
                .isActive(true)
                .build();

        Route savedRoute = routeRepository.save(route);

        // Save each route stop
        List<RouteStop> routeStops = new ArrayList<>();
        for (RouteRequest.RouteStopEntry entry : request.getStops()) {
            Stop stop = stopRepository.findById(entry.getStopId())
                    .orElseThrow(() -> new RuntimeException("Stop not found: " + entry.getStopId()));

            RouteStop routeStop = RouteStop.builder()
                    .route(savedRoute)
                    .stop(stop)
                    .stopSequence(entry.getSequence())
                    .distanceFromStartKm(entry.getDistanceFromStartKm())
                    .build();

            routeStops.add(routeStop);
        }

        routeStopRepository.saveAll(routeStops);
        savedRoute.setRouteStops(routeStops);

        log.info("Route added with id: {}", savedRoute.getId());
        return RouteDetailResponse.from(savedRoute);
    }

    // -----------------------------------------------
    // Toggle route active/inactive (Admin only)
    // -----------------------------------------------
    public RouteResponse toggleRouteStatus(Long id) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found with id: " + id));

        route.setIsActive(!route.getIsActive());
        Route updated = routeRepository.save(route);

        log.info("Route {} status toggled to: {}", id, updated.getIsActive());
        return RouteResponse.from(updated);
    }

    // -----------------------------------------------
    // Delete route (Admin only)
    // -----------------------------------------------
    @Transactional
    public void deleteRoute(Long id) {
        log.info("Deleting route id: {}", id);

        if (!routeRepository.existsById(id)) {
            throw new RuntimeException("Route not found with id: " + id);
        }
        routeRepository.deleteById(id);  // cascade deletes route_stops too
    }

    // -----------------------------------------------
    // Update route (Admin only)
    // -----------------------------------------------
    @Transactional
    public RouteDetailResponse updateRoute(Long id, RouteRequest request) {
        log.info("Updating route id: {}", id);

        if (request.getStops() == null || request.getStops().size() < 2) {
            throw new RuntimeException("A route must have at least 2 stops");
        }

        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found with id: " + id));

        Long firstStopId = request.getStops().get(0).getStopId();
        Long lastStopId  = request.getStops().get(request.getStops().size() - 1).getStopId();

        Stop startStop = stopRepository.findById(firstStopId)
                .orElseThrow(() -> new RuntimeException("Start stop not found: " + firstStopId));
        Stop endStop = stopRepository.findById(lastStopId)
                .orElseThrow(() -> new RuntimeException("End stop not found: " + lastStopId));

        route.setRouteNumber(request.getRouteNumber());
        route.setRouteName(request.getRouteName());
        route.setStartStop(startStop);
        route.setEndStop(endStop);
        route.setTotalStops(request.getStops().size());

        // Clear existing stops
        routeStopRepository.deleteByRouteId(id);

        // Save each new route stop
        List<RouteStop> routeStops = new ArrayList<>();
        for (RouteRequest.RouteStopEntry entry : request.getStops()) {
            Stop stop = stopRepository.findById(entry.getStopId())
                    .orElseThrow(() -> new RuntimeException("Stop not found: " + entry.getStopId()));

            RouteStop routeStop = RouteStop.builder()
                    .route(route)
                    .stop(stop)
                    .stopSequence(entry.getSequence())
                    .distanceFromStartKm(entry.getDistanceFromStartKm())
                    .build();

            routeStops.add(routeStop);
        }

        routeStopRepository.saveAll(routeStops);
        route.setRouteStops(routeStops);

        Route updatedRoute = routeRepository.save(route);

        log.info("Route updated with id: {}", updatedRoute.getId());
        return RouteDetailResponse.from(updatedRoute);
    }
}
