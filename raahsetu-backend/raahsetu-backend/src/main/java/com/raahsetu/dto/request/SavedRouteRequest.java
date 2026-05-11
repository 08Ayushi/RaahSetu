package com.raahsetu.dto.request;

import lombok.Data;

import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Data
public class SavedRouteRequest {

    @NotNull(message = "Source stop ID is required")
    private Long sourceStopId;

    @NotNull(message = "Destination stop ID is required")
    private Long destStopId;

    // Optional — user can name this route
    @Size(max = 100, message = "Label must be under 100 characters")
    private String label;
}
