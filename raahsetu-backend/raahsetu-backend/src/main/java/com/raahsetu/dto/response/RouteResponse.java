package com.raahsetu.dto.response;

import com.raahsetu.entity.Route;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RouteResponse {

    private Long id;
    private String routeNumber;
    private String routeName;
    private String startStopName;
    private String endStopName;
    private Integer totalStops;
    private Boolean isActive;

    public static RouteResponse from(Route route) {
        return RouteResponse.builder()
                .id(route.getId())
                .routeNumber(route.getRouteNumber())
                .routeName(route.getRouteName())
                .startStopName(route.getStartStop().getStopName())
                .endStopName(route.getEndStop().getStopName())
                .totalStops(route.getTotalStops())
                .isActive(route.getIsActive())
                .build();
    }
}
