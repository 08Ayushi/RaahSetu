package com.raahsetu.repository;

import com.raahsetu.entity.Stop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StopRepository extends JpaRepository<Stop, Long> {

    // Search stops by name (case-insensitive)
    List<Stop> findByStopNameContainingIgnoreCase(String keyword);

    // Find nearby stops using Haversine formula (within radiusKm)
    @Query(value = "SELECT *, (6371 * ACOS(COS(RADIANS(:lat)) * COS(RADIANS(latitude)) * COS(RADIANS(longitude) - RADIANS(:lng)) + SIN(RADIANS(:lat)) * SIN(RADIANS(latitude)) )) AS distance FROM stops HAVING distance <= :radiusKm ORDER BY distance ASC LIMIT 10", nativeQuery = true)
    List<Stop> findNearbyStops(
            @Param("lat") Double latitude,
            @Param("lng") Double longitude,
            @Param("radiusKm") Double radiusKm
    );
}
