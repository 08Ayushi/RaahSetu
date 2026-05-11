package com.raahsetu.dto.request;

import lombok.Data;

import javax.validation.constraints.NotNull;
import java.util.List;

@Data
public class JourneyPlanRequest {

    @NotNull(message = "Source stop ID is required")
    private Long sourceStopId;

    @NotNull(message = "Destination stop ID is required")
    private Long destinationStopId;

    // User's GPS location (optional — used for nearby stop bonus scoring)
    private Double userLatitude;
    private Double userLongitude;

    // User preferences — list can contain any combination
    // Accepted values: LESS_WALKING, FEWER_INTERCHANGES, FASTEST, CHEAPEST
    private List<String> preferences;
}
