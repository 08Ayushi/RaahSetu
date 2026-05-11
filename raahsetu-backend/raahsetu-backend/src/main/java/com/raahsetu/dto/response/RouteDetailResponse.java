package com.raahsetu.dto.response;

import com.raahsetu.entity.Route;
import com.raahsetu.entity.RouteStop;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RouteDetailResponse {

    private Long id;
    private String routeNumber;
    private String routeName;
    private Integer totalStops;
    private Boolean isActive;
    private List<StopInRoute> stops;   // ordered stop list

    // -----------------------------------------------
    // Inner class — one stop entry in a route
    // -----------------------------------------------
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StopInRoute {
        private Long stopId;
        private String stopName;
        private Integer sequence;
        private Double latitude;
        private Double longitude;
        private String landmark;
        private BigDecimal distanceFromStartKm;
    }

    // -----------------------------------------------
    // Static mapper
    // -----------------------------------------------
    public static RouteDetailResponse from(Route route) {
        List<StopInRoute> stops = route.getRouteStops().stream()
                .map(rs -> StopInRoute.builder()
                        .stopId(rs.getStop().getId())
                        .stopName(rs.getStop().getStopName())
                        .sequence(rs.getStopSequence())
                        .latitude(rs.getStop().getLatitude())
                        .longitude(rs.getStop().getLongitude())
                        .landmark(rs.getStop().getLandmark())
                        .distanceFromStartKm(rs.getDistanceFromStartKm())
                        .build()
                )
                .collect(Collectors.toList());

        return RouteDetailResponse.builder()
                .id(route.getId())
                .routeNumber(route.getRouteNumber())
                .routeName(route.getRouteName())
                .totalStops(route.getTotalStops())
                .isActive(route.getIsActive())
                .stops(stops)
                .build();
    }
}
