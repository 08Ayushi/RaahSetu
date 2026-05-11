package com.raahsetu.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SearchResponse {

    // Journey summary
    private String sourceStopName;
    private String destinationStopName;
    private int totalStops;
    private int totalInterchanges;

    // Step by step instructions shown to user
    private List<JourneyStep> steps;

    // All stop coordinates for drawing on Leaflet map
    private List<MapPoint> mapPoints;

    // -----------------------------------------------
    // One step = one bus segment
    // e.g. "Board 1U at ISCON, ride 4 stops, get off at Kalupur"
    // -----------------------------------------------
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JourneyStep {
        private int stepNumber;
        private String instruction;           // human-readable full sentence
        private String routeNumber;           // e.g. "1U"
        private String routeName;             // e.g. "ISCON to Naroda"
        private String boardAt;              // stop name to board
        private String alightAt;             // stop name to get off
        private int stopsToRide;             // how many stops on this bus
        private boolean isInterchange;        // true if user needs to switch bus here
    }

    // -----------------------------------------------
    // One point on the map for Leaflet polyline
    // -----------------------------------------------
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MapPoint {
        private String stopName;
        private Double latitude;
        private Double longitude;
        private boolean isInterchange;       // show different marker colour
        private boolean isSource;
        private boolean isDestination;
    }
}
