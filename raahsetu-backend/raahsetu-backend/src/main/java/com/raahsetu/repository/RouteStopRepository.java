package com.raahsetu.repository;

import com.raahsetu.entity.RouteStop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RouteStopRepository extends JpaRepository<RouteStop, Long> {

    @Query("SELECT rs FROM RouteStop rs JOIN FETCH rs.route JOIN FETCH rs.stop")
    List<RouteStop> findAllWithRouteAndStop();

    // Get all stops for a route in order
    List<RouteStop> findByRouteIdOrderByStopSequenceAsc(Long routeId);

    // Get all routes passing through a stop
    List<RouteStop> findByStopId(Long stopId);

    // Get stop sequence number of a stop within a route
    @Query("SELECT rs FROM RouteStop rs WHERE rs.route.id = :routeIdn AND rs.stop.id = :stopId")
    RouteStop findByRouteIdAndStopId(
            @Param("routeId") Long routeId,
            @Param("stopId") Long stopId
    );

    @Modifying
    @Query("DELETE FROM RouteStop rs WHERE rs.route.id = :routeId")
    void deleteByRouteId(@Param("routeId") Long routeId);
}
