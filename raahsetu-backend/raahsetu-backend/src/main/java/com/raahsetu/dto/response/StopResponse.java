package com.raahsetu.dto.response;

import com.raahsetu.entity.Stop;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StopResponse {

    private Long id;
    private String stopName;
    private Double latitude;
    private Double longitude;
    private String landmark;

    // Optional — only populated for nearby stop results
    private Double distanceKm;

    // Static mapper — keeps controllers and services clean
    public static StopResponse from(Stop stop) {
        return StopResponse.builder()
                .id(stop.getId())
                .stopName(stop.getStopName())
                .latitude(stop.getLatitude())
                .longitude(stop.getLongitude())
                .landmark(stop.getLandmark())
                .build();
    }
}
