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
public class JourneyRecommendation {

    // Recommendation identity
    private int rank;                          // 1 = best match
    private String title;                      // e.g. "Least Walking Route"
    private String subtitle;                   // e.g. "Direct BRTS — no interchange"
    private String tagline;                    // one-line reason e.g. "Best for beginners"

    // Match score
    private int matchPercent;                  // 0–100
    private String matchLabel;                 // "Excellent", "Good", "Fair"
    private String matchColor;                 // "green", "orange", "gray"

    // Score breakdown — shown in detail view
    private List<ScoreFactor> scoreFactors;

    // Journey stats
    private int totalStops;
    private int totalInterchanges;
    private int estimatedWalkingMeters;        // walking distance to/from stop
    private int estimatedTimeMinutes;          // total journey time estimate

    // Step by step (reused from SearchResponse)
    private List<JourneyStep> steps;

    // Map points (reused from SearchResponse)
    private List<MapPoint> mapPoints;

    // Why this score — shown on detail page
    private List<String> whyReasons;           // e.g. ["Only 1 bus needed", "BRTS is faster"]
    private List<String> tradeoffs;            // e.g. ["Slightly longer walking to stop"]

    // -----------------------------------------------
    // Score factor — one row in the breakdown bar
    // -----------------------------------------------
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScoreFactor {
        private String label;          // e.g. "Walking distance"
        private int score;             // 0–100
        private String icon;           // emoji for UI
        private String description;    // e.g. "Only 200m walk to board"
    }

    // -----------------------------------------------
    // Journey step (same as SearchResponse.JourneyStep)
    // -----------------------------------------------
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JourneyStep {
        private int stepNumber;
        private String instruction;
        private String routeNumber;
        private String routeName;
        private String boardAt;
        private String alightAt;
        private int stopsToRide;
        private boolean isInterchange;
    }

    // -----------------------------------------------
    // Map point for Leaflet
    // -----------------------------------------------
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MapPoint {
        private String stopName;
        private Double latitude;
        private Double longitude;
        private boolean isSource;
        private boolean isDestination;
        private boolean isInterchange;
    }
}
