package com.raahsetu.dto.request;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

@Data
public class RouteRequest {

    @NotBlank(message = "Route number is required")
    private String routeNumber;

    @NotBlank(message = "Route name is required")
    private String routeName;

    // Ordered list of stop IDs as they appear on this route
    @NotNull(message = "Stop list is required")
    private List<RouteStopEntry> stops;

    // -----------------------------------------------
    // Inner class — one entry in the stop list
    // -----------------------------------------------
    @Data
    public static class RouteStopEntry {
        @NotNull(message = "Stop ID is required")
        private Long stopId;

        @NotNull(message = "Stop sequence is required")
        private Integer sequence;

        private BigDecimal distanceFromStartKm;   // optional
    }
}
