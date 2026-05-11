package com.raahsetu.dto.response;

import com.raahsetu.entity.SavedRoute;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedRouteResponse {

    private Long id;
    private Long sourceStopId;
    private String sourceStopName;
    private Long destStopId;
    private String destStopName;
    private String label;
    private LocalDateTime savedAt;

    public static SavedRouteResponse from(SavedRoute savedRoute) {
        return SavedRouteResponse.builder()
                .id(savedRoute.getId())
                .sourceStopId(savedRoute.getSourceStop().getId())
                .sourceStopName(savedRoute.getSourceStop().getStopName())
                .destStopId(savedRoute.getDestStop().getId())
                .destStopName(savedRoute.getDestStop().getStopName())
                .label(savedRoute.getLabel())
                .savedAt(savedRoute.getSavedAt())
                .build();
    }
}
