package com.raahsetu.service;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

/**
 * Represents the state of one node during BFS traversal.
 * Tracks the full path taken to reach this stop.
 */
@Data
@AllArgsConstructor
public class BfsNode {

    private Long currentStopId;

    // The edge we took to arrive at this stop (null for source)
    private GraphEdge edgeTaken;

    // Full path of edges from source to this node
    private List<GraphEdge> pathSoFar;
}
