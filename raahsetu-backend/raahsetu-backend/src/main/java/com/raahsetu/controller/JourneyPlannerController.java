package com.raahsetu.controller;

import com.raahsetu.dto.ApiResponse;
import com.raahsetu.dto.request.JourneyPlanRequest;
import com.raahsetu.dto.response.JourneyRecommendation;
import com.raahsetu.service.JourneyPlannerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/journey")
@RequiredArgsConstructor
public class JourneyPlannerController {

    private final JourneyPlannerService journeyPlannerService;

    @PostMapping("/plan")
    public ResponseEntity<ApiResponse<List<JourneyRecommendation>>> planJourney(
            @Valid @RequestBody JourneyPlanRequest request
    ) {
        List<JourneyRecommendation> recommendations = journeyPlannerService.plan(request);
        return ResponseEntity.ok(
                ApiResponse.success("Journey recommendations ready", recommendations)
        );
    }
}
