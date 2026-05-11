package com.raahsetu.dto.request;

import lombok.Data;

import javax.validation.constraints.NotNull;

@Data
public class SearchRequest {

    @NotNull(message = "Source stop ID is required")
    private Long sourceStopId;

    @NotNull(message = "Destination stop ID is required")
    private Long destinationStopId;
}
