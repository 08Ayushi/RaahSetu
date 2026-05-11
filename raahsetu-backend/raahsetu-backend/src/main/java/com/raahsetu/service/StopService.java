package com.raahsetu.service;

import com.raahsetu.dto.request.StopRequest;
import com.raahsetu.dto.response.StopResponse;
import com.raahsetu.entity.Stop;
import com.raahsetu.repository.StopRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class StopService {

    private final StopRepository stopRepository;

    // -----------------------------------------------
    // Get all stops
    // -----------------------------------------------
    public List<StopResponse> getAllStops() {
        log.info("Fetching all stops");
        return stopRepository.findAll()
                .stream()
                .map(StopResponse::from)
                .collect(Collectors.toList());
    }

    // -----------------------------------------------
    // Get single stop by ID
    // -----------------------------------------------
    public StopResponse getStopById(Long id) {
        Stop stop = stopRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Stop not found with id: " + id));
        return StopResponse.from(stop);
    }

    // -----------------------------------------------
    // Search stops by name keyword
    // -----------------------------------------------
    public List<StopResponse> searchStops(String keyword) {
        log.info("Searching stops with keyword: {}", keyword);
        return stopRepository.findByStopNameContainingIgnoreCase(keyword)
                .stream()
                .map(StopResponse::from)
                .collect(Collectors.toList());
    }

    // -----------------------------------------------
    // Get nearby stops by user's GPS location
    // -----------------------------------------------
    public List<StopResponse> getNearbyStops(Double latitude, Double longitude, Double radiusKm) {
        log.info("Finding stops near lat={}, lng={} within {}km", latitude, longitude, radiusKm);

        // Default radius 1.5 km if not provided
        double radius = (radiusKm != null) ? radiusKm : 1.5;

        return stopRepository.findNearbyStops(latitude, longitude, radius)
                .stream()
                .map(StopResponse::from)
                .collect(Collectors.toList());
    }

    // -----------------------------------------------
    // Add new stop (Admin only)
    // -----------------------------------------------
    public StopResponse addStop(StopRequest request) {
        log.info("Adding new stop: {}", request.getStopName());

        Stop stop = Stop.builder()
                .stopName(request.getStopName())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .landmark(request.getLandmark())
                .build();

        Stop saved = stopRepository.save(stop);
        log.info("Stop added with id: {}", saved.getId());
        return StopResponse.from(saved);
    }

    // -----------------------------------------------
    // Update stop (Admin only)
    // -----------------------------------------------
    public StopResponse updateStop(Long id, StopRequest request) {
        log.info("Updating stop id: {}", id);

        Stop stop = stopRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Stop not found with id: " + id));

        stop.setStopName(request.getStopName());
        stop.setLatitude(request.getLatitude());
        stop.setLongitude(request.getLongitude());
        stop.setLandmark(request.getLandmark());

        Stop updated = stopRepository.save(stop);
        return StopResponse.from(updated);
    }

    // -----------------------------------------------
    // Delete stop (Admin only)
    // -----------------------------------------------
    public void deleteStop(Long id) {
        log.info("Deleting stop id: {}", id);

        if (!stopRepository.existsById(id)) {
            throw new RuntimeException("Stop not found with id: " + id);
        }
        stopRepository.deleteById(id);
    }
}
