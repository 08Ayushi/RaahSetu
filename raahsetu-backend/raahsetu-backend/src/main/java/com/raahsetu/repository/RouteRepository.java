package com.raahsetu.repository;

import com.raahsetu.entity.Route;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RouteRepository extends JpaRepository<Route, Long> {

    // Get all active routes
    List<Route> findByIsActiveTrue();

    // Get route by route number (e.g. "1U")
    Optional<Route> findByRouteNumberIgnoreCase(String routeNumber);

    // Find all routes that pass through a given stop
    @Query("SELECT DISTINCT r FROM Route r JOIN r.routeStops rs WHERE rs.stop.id = :stopId AND r.isActive = true ORDER BY r.routeNumber ASC")
    List<Route> findRoutesByStopId(@Param("stopId") Long stopId);

    // Search routes by name or number
    @Query("SELECT r FROM Route r WHERE (LOWER(r.routeName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(r.routeNumber) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND r.isActive = true")
    List<Route> searchRoutes(@Param("keyword") String keyword);
}
