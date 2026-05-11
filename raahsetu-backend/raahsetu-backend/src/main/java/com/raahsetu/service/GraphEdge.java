package com.raahsetu.service;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Represents a directed connection between two consecutive stops on a route.
 * Used internally by the BFS graph builder.
 *
 * Example:
 *   fromStopId = 1 (ISCON)
 *   toStopId   = 2 (Memnagar)
 *   routeId    = 1
 *   routeNumber= "1U"
 */
@Data
@AllArgsConstructor
public class GraphEdge {

    private Long fromStopId;
    private Long toStopId;
    private Long routeId;
    private String routeNumber;
    private String routeName;
}
