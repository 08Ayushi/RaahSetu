package com.raahsetu.service;

import com.raahsetu.dto.response.SearchResponse;
import com.raahsetu.entity.RouteStop;
import com.raahsetu.entity.Stop;
import com.raahsetu.repository.RouteStopRepository;
import com.raahsetu.repository.StopRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RouteFinderService {

    private final RouteStopRepository routeStopRepository;
    private final StopRepository stopRepository;

    // -----------------------------------------------
    // MAIN METHOD — called by controller
    // -----------------------------------------------
    public SearchResponse findRoute(Long sourceStopId, Long destinationStopId) {
        log.info("Finding route from stopId={} to stopId={}", sourceStopId, destinationStopId);

        // Validate both stops exist
        Stop sourceStop = stopRepository.findById(sourceStopId)
                .orElseThrow(() -> new RuntimeException("Source stop not found"));
        Stop destinationStop = stopRepository.findById(destinationStopId)
                .orElseThrow(() -> new RuntimeException("Destination stop not found"));

        if (sourceStopId.equals(destinationStopId)) {
            throw new RuntimeException("Source and destination cannot be the same stop");
        }

        // Step 1: Build adjacency graph from all route_stops in DB
        Map<Long, List<GraphEdge>> graph = buildGraph();

        // Step 2: Run BFS to find shortest path (fewest stops)
        List<GraphEdge> path = bfs(graph, sourceStopId, destinationStopId);

        if (path == null || path.isEmpty()) {
            throw new RuntimeException(
                "No route found between " + sourceStop.getStopName() +
                " and " + destinationStop.getStopName() +
                ". These stops may not be connected in the current data."
            );
        }

        // Step 3: Convert raw edge path → human-readable steps
        List<SearchResponse.JourneyStep> steps = buildJourneySteps(path);

        // Step 4: Build map points for Leaflet
        List<SearchResponse.MapPoint> mapPoints = buildMapPoints(
                path, sourceStopId, destinationStopId
        );

        // Step 5: Count interchanges
        int interchanges = countInterchanges(path);
        int totalStops   = path.size();

        return SearchResponse.builder()
                .sourceStopName(sourceStop.getStopName())
                .destinationStopName(destinationStop.getStopName())
                .totalStops(totalStops)
                .totalInterchanges(interchanges)
                .steps(steps)
                .mapPoints(mapPoints)
                .build();
    }

    // ===============================================
    // STEP 1 — Build adjacency graph
    //
    // For each route, connect consecutive stops:
    //   stop1 → stop2 → stop3 → stop4
    // Each directed edge stores the route info.
    // ===============================================
    private Map<Long, List<GraphEdge>> buildGraph() {
        log.debug("Building transit graph from DB");

        // Fetch all route_stops grouped by route
        List<RouteStop> allRouteStops = routeStopRepository.findAll();

        // Group by routeId, sorted by sequence
        Map<Long, List<RouteStop>> byRoute = allRouteStops.stream()
                .collect(Collectors.groupingBy(
                        rs -> rs.getRoute().getId(),
                        Collectors.collectingAndThen(
                                Collectors.toList(),
                                list -> {
                                    list.sort(Comparator.comparingInt(RouteStop::getStopSequence));
                                    return list;
                                }
                        )
                ));

        Map<Long, List<GraphEdge>> graph = new HashMap<>();

        for (Map.Entry<Long, List<RouteStop>> entry : byRoute.entrySet()) {
            List<RouteStop> stops = entry.getValue();

            for (int i = 0; i < stops.size() - 1; i++) {
                RouteStop current = stops.get(i);
                RouteStop next    = stops.get(i + 1);

                Long fromId = current.getStop().getId();
                Long toId   = next.getStop().getId();

                GraphEdge edge = new GraphEdge(
                        fromId,
                        toId,
                        current.getRoute().getId(),
                        current.getRoute().getRouteNumber(),
                        current.getRoute().getRouteName()
                );

                // Add forward edge
                graph.computeIfAbsent(fromId, k -> new ArrayList<>()).add(edge);

                // Add reverse edge — buses run both ways
                GraphEdge reverseEdge = new GraphEdge(
                        toId, fromId,
                        current.getRoute().getId(),
                        current.getRoute().getRouteNumber(),
                        current.getRoute().getRouteName()
                );
                graph.computeIfAbsent(toId, k -> new ArrayList<>()).add(reverseEdge);
            }
        }

        log.debug("Graph built with {} nodes", graph.size());
        return graph;
    }

    // ===============================================
    // STEP 2 — BFS to find shortest path
    //
    // Returns list of edges from source to destination.
    // BFS guarantees fewest number of stops (hops).
    // ===============================================
    private List<GraphEdge> bfs(
            Map<Long, List<GraphEdge>> graph,
            Long sourceId,
            Long destinationId
    ) {
        log.debug("Running BFS from {} to {}", sourceId, destinationId);

        Queue<BfsNode> queue   = new LinkedList<>();
        Set<Long> visited      = new HashSet<>();

        // Start BFS from source
        queue.add(new BfsNode(sourceId, null, new ArrayList<>()));
        visited.add(sourceId);

        while (!queue.isEmpty()) {
            BfsNode current = queue.poll();

            // Destination reached — return the path
            if (current.getCurrentStopId().equals(destinationId)) {
                log.debug("Path found with {} edges", current.getPathSoFar().size());
                return current.getPathSoFar();
            }

            // Explore all neighbours
            List<GraphEdge> neighbours = graph.getOrDefault(
                    current.getCurrentStopId(), Collections.emptyList()
            );

            for (GraphEdge edge : neighbours) {
                if (!visited.contains(edge.getToStopId())) {
                    visited.add(edge.getToStopId());

                    // Build new path = old path + this edge
                    List<GraphEdge> newPath = new ArrayList<>(current.getPathSoFar());
                    newPath.add(edge);

                    queue.add(new BfsNode(edge.getToStopId(), edge, newPath));
                }
            }
        }

        return null; // No path found
    }

    // ===============================================
    // STEP 3 — Convert edge list → Journey steps
    //
    // Groups consecutive edges on the same route
    // into one "ride" step. Adds interchange steps
    // where the user switches routes.
    // ===============================================
    private List<SearchResponse.JourneyStep> buildJourneySteps(List<GraphEdge> path) {
        List<SearchResponse.JourneyStep> steps = new ArrayList<>();

        if (path.isEmpty()) return steps;

        int stepNumber     = 1;
        GraphEdge first    = path.get(0);
        String boardAt     = getStopName(first.getFromStopId());
        String currentRoute = first.getRouteNumber();
        int stopsOnThisBus  = 1;

        for (int i = 1; i < path.size(); i++) {
            GraphEdge edge     = path.get(i);
            GraphEdge prevEdge = path.get(i - 1);

            boolean routeChanged = !edge.getRouteNumber().equals(currentRoute);

            if (routeChanged) {
                // Close previous segment — user gets off here
                String alightAt = getStopName(prevEdge.getToStopId());

                steps.add(SearchResponse.JourneyStep.builder()
                        .stepNumber(stepNumber++)
                        .routeNumber(prevEdge.getRouteNumber())
                        .routeName(prevEdge.getRouteName())
                        .boardAt(boardAt)
                        .alightAt(alightAt)
                        .stopsToRide(stopsOnThisBus)
                        .isInterchange(true)
                        .instruction(buildInstruction(
                                prevEdge.getRouteNumber(),
                                boardAt,
                                alightAt,
                                stopsOnThisBus,
                                true
                        ))
                        .build());

                // Start new segment from interchange stop
                boardAt       = alightAt;
                currentRoute  = edge.getRouteNumber();
                stopsOnThisBus = 1;

            } else {
                stopsOnThisBus++;
            }
        }

        // Close the final segment
        GraphEdge lastEdge = path.get(path.size() - 1);
        String finalAlightAt = getStopName(lastEdge.getToStopId());

        steps.add(SearchResponse.JourneyStep.builder()
                .stepNumber(stepNumber)
                .routeNumber(lastEdge.getRouteNumber())
                .routeName(lastEdge.getRouteName())
                .boardAt(boardAt)
                .alightAt(finalAlightAt)
                .stopsToRide(stopsOnThisBus)
                .isInterchange(false)
                .instruction(buildInstruction(
                        lastEdge.getRouteNumber(),
                        boardAt,
                        finalAlightAt,
                        stopsOnThisBus,
                        false
                ))
                .build());

        return steps;
    }

    // ===============================================
    // Build one human-readable instruction sentence
    // ===============================================
    private String buildInstruction(
            String routeNumber,
            String boardAt,
            String alightAt,
            int stops,
            boolean interchange
    ) {
        String stopWord = (stops == 1) ? "stop" : "stops";

        String instruction = String.format(
                "Board BRTS bus %s at %s → ride %d %s → get off at %s.",
                routeNumber, boardAt, stops, stopWord, alightAt
        );

        if (interchange) {
            instruction += " 🔄 Interchange here — wait for your next bus.";
        } else {
            instruction += " 🎯 You have reached your destination!";
        }

        return instruction;
    }

    // ===============================================
    // STEP 4 — Build map points for Leaflet
    // ===============================================
    private List<SearchResponse.MapPoint> buildMapPoints(
            List<GraphEdge> path,
            Long sourceId,
            Long destinationId
    ) {
        List<SearchResponse.MapPoint> points = new ArrayList<>();
        Set<Long> interchangeStopIds = findInterchangeStopIds(path);

        // Add source stop
        Stop source = stopRepository.findById(sourceId).orElse(null);
        if (source != null) {
            points.add(SearchResponse.MapPoint.builder()
                    .stopName(source.getStopName())
                    .latitude(source.getLatitude())
                    .longitude(source.getLongitude())
                    .isSource(true)
                    .isDestination(false)
                    .isInterchange(false)
                    .build());
        }

        // Add all intermediate stops
        for (GraphEdge edge : path) {
            Long stopId = edge.getToStopId();
            if (stopId.equals(destinationId)) continue; // added separately below

            Stop stop = stopRepository.findById(stopId).orElse(null);
            if (stop != null) {
                points.add(SearchResponse.MapPoint.builder()
                        .stopName(stop.getStopName())
                        .latitude(stop.getLatitude())
                        .longitude(stop.getLongitude())
                        .isSource(false)
                        .isDestination(false)
                        .isInterchange(interchangeStopIds.contains(stopId))
                        .build());
            }
        }

        // Add destination stop
        Stop destination = stopRepository.findById(destinationId).orElse(null);
        if (destination != null) {
            points.add(SearchResponse.MapPoint.builder()
                    .stopName(destination.getStopName())
                    .latitude(destination.getLatitude())
                    .longitude(destination.getLongitude())
                    .isSource(false)
                    .isDestination(true)
                    .isInterchange(false)
                    .build());
        }

        return points;
    }

    // ===============================================
    // Helper — find stops where route changes
    // ===============================================
    private Set<Long> findInterchangeStopIds(List<GraphEdge> path) {
        Set<Long> interchangeIds = new HashSet<>();
        for (int i = 1; i < path.size(); i++) {
            if (!path.get(i).getRouteNumber().equals(path.get(i - 1).getRouteNumber())) {
                interchangeIds.add(path.get(i - 1).getToStopId());
            }
        }
        return interchangeIds;
    }

    // ===============================================
    // Helper — count how many times user switches bus
    // ===============================================
    private int countInterchanges(List<GraphEdge> path) {
        int count = 0;
        for (int i = 1; i < path.size(); i++) {
            if (!path.get(i).getRouteNumber().equals(path.get(i - 1).getRouteNumber())) {
                count++;
            }
        }
        return count;
    }



    // ===============================================
    // Helper — fetch stop name from DB by ID
    // ===============================================
    private String getStopName(Long stopId) {
        return stopRepository.findById(stopId)
                .map(Stop::getStopName)
                .orElse("Unknown Stop");
    }
}
