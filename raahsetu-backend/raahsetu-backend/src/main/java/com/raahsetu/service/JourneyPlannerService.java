package com.raahsetu.service;

import com.raahsetu.dto.request.JourneyPlanRequest;
import com.raahsetu.dto.response.JourneyRecommendation;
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
public class JourneyPlannerService {

    private final RouteStopRepository routeStopRepository;
    private final StopRepository stopRepository;

    public List<JourneyRecommendation> plan(JourneyPlanRequest request) {
        log.info("Planning journey from {} to {} with prefs: {}",
                request.getSourceStopId(), request.getDestinationStopId(), request.getPreferences());

        Stop source = stopRepository.findById(request.getSourceStopId())
                .orElseThrow(() -> new RuntimeException("Source stop not found"));
        Stop destination = stopRepository.findById(request.getDestinationStopId())
                .orElseThrow(() -> new RuntimeException("Destination stop not found"));

        if (request.getSourceStopId().equals(request.getDestinationStopId())) {
            throw new RuntimeException("Source and destination cannot be the same stop");
        }

        List<String> prefs = request.getPreferences() == null
                ? new ArrayList<>()
                : request.getPreferences();

        Map<Long, List<GraphEdge>> graph = buildGraph();
        List<List<GraphEdge>> candidatePaths = findMultiplePaths(
                graph, request.getSourceStopId(), request.getDestinationStopId());

        if (candidatePaths.isEmpty()) {
            throw new RuntimeException("No routes found between these stops");
        }

        List<ScoredPath> scoredPaths = candidatePaths.stream()
                .map(path -> scorePath(path, prefs, request, source))
                .sorted(Comparator.comparingInt(ScoredPath::getTotalScore).reversed())
                .limit(3)
                .collect(Collectors.toList());

        List<JourneyRecommendation> recommendations = new ArrayList<>();
        for (int i = 0; i < scoredPaths.size(); i++) {
            recommendations.add(buildRecommendation(scoredPaths.get(i), i + 1, source, destination));
        }

        return recommendations;
    }

    private List<List<GraphEdge>> findMultiplePaths(
            Map<Long, List<GraphEdge>> graph, Long sourceId, Long destId) {

        List<List<GraphEdge>> results = new ArrayList<>();
        Queue<BfsNode> queue = new LinkedList<>();
        queue.add(new BfsNode(sourceId, null, new ArrayList<>()));

        int maxPathLength = 30;
        
        // Track the minimum path length to each node to prevent exponential explosion
        Map<Long, Integer> minPathLen = new HashMap<>();
        minPathLen.put(sourceId, 0);

        while (!queue.isEmpty() && results.size() < 5) {
            BfsNode current = queue.poll();

            if (current.getPathSoFar().size() > maxPathLength) {
                continue;
            }

            if (current.getCurrentStopId().equals(destId)) {
                results.add(current.getPathSoFar());
                continue;
            }

            List<GraphEdge> neighbours = graph.getOrDefault(
                    current.getCurrentStopId(), Collections.emptyList());

            Set<Long> visitedInPath = current.getPathSoFar().stream()
                    .map(GraphEdge::getFromStopId)
                    .collect(Collectors.toSet());
            visitedInPath.add(current.getCurrentStopId());

            for (GraphEdge edge : neighbours) {
                Long nextNode = edge.getToStopId();
                int nextPathLen = current.getPathSoFar().size() + 1;
                
                int currentMin = minPathLen.getOrDefault(nextNode, 100000);
                
                // Prune paths that are significantly longer than the shortest path to this node
                if (nextPathLen <= currentMin + 2) {
                    if (nextPathLen < currentMin) {
                        minPathLen.put(nextNode, nextPathLen);
                    }
                    
                    if (!visitedInPath.contains(nextNode)) {
                        List<GraphEdge> newPath = new ArrayList<>(current.getPathSoFar());
                        newPath.add(edge);
                        queue.add(new BfsNode(nextNode, edge, newPath));
                    }
                }
            }
        }

        return results;
    }

    private ScoredPath scorePath(
            List<GraphEdge> path,
            List<String> prefs,
            JourneyPlanRequest request,
            Stop source
    ) {
        int interchanges = countInterchanges(path);
        int totalStops = path.size();
        int walkingMeters = estimateWalkingMeters(request, source);

        int walkScore = walkingMeters < 200 ? 100
                : walkingMeters < 500 ? 80
                : walkingMeters < 1000 ? 60
                : walkingMeters < 2000 ? 40 : 20;

        int interchangeScore = interchanges == 0 ? 100
                : interchanges == 1 ? 70
                : interchanges == 2 ? 40 : 20;

        int speedScore = totalStops <= 5 ? 100
                : totalStops <= 10 ? 80
                : totalStops <= 15 ? 60
                : totalStops <= 20 ? 40 : 20;

        int cheapScore = totalStops <= 5 ? 100
                : totalStops <= 10 ? 80
                : totalStops <= 15 ? 60
                : totalStops <= 20 ? 40 : 20;

        Map<String, Integer> weights = new LinkedHashMap<>();
        weights.put("LESS_WALKING", prefs.contains("LESS_WALKING") ? 35 : 10);
        weights.put("FEWER_INTERCHANGES", prefs.contains("FEWER_INTERCHANGES") ? 35 : 15);
        weights.put("FASTEST", prefs.contains("FASTEST") ? 30 : 15);
        weights.put("CHEAPEST", prefs.contains("CHEAPEST") ? 25 : 10);

        int totalWeight = weights.values().stream().mapToInt(Integer::intValue).sum();

        Map<String, Integer> scores = new LinkedHashMap<>();
        scores.put("LESS_WALKING", walkScore);
        scores.put("FEWER_INTERCHANGES", interchangeScore);
        scores.put("FASTEST", speedScore);
        scores.put("CHEAPEST", cheapScore);

        int weightedTotal = 0;
        for (String key : weights.keySet()) {
            weightedTotal += scores.get(key) * weights.get(key);
        }
        int finalScore = Math.min(98, weightedTotal / totalWeight);

        List<JourneyRecommendation.ScoreFactor> factors = new ArrayList<>();
        factors.add(JourneyRecommendation.ScoreFactor.builder()
                .label("Walking distance")
                .score(walkScore)
                .icon("Walk")
                .description(walkingMeters + "m walk to board")
                .build());
        factors.add(JourneyRecommendation.ScoreFactor.builder()
                .label("Interchanges")
                .score(interchangeScore)
                .icon("Swap")
                .description(interchanges == 0 ? "No bus change needed" : interchanges + " bus change(s)")
                .build());
        factors.add(JourneyRecommendation.ScoreFactor.builder()
                .label("Journey speed")
                .score(speedScore)
                .icon("Time")
                .description(totalStops + " stops, about " + estimateTime(totalStops, interchanges) + " mins")
                .build());
        factors.add(JourneyRecommendation.ScoreFactor.builder()
                .label("Trip efficiency")
                .score(cheapScore)
                .icon("Cost")
                .description("Estimated from total stops and bus changes")
                .build());

        return ScoredPath.builder()
                .path(path)
                .totalScore(finalScore)
                .walkScore(walkScore)
                .interchangeScore(interchangeScore)
                .speedScore(speedScore)
                .interchanges(interchanges)
                .totalStops(totalStops)
                .walkingMeters(walkingMeters)
                .scoreFactors(factors)
                .build();
    }

    private JourneyRecommendation buildRecommendation(
            ScoredPath sp, int rank, Stop source, Stop destination) {

        String title = buildTitle(sp, rank);
        String subtitle = buildSubtitle(sp);
        String tagline = buildTagline(sp);
        String matchLabel = sp.getTotalScore() >= 80 ? "Excellent"
                : sp.getTotalScore() >= 60 ? "Good" : "Fair";
        String matchColor = sp.getTotalScore() >= 80 ? "green"
                : sp.getTotalScore() >= 60 ? "orange" : "gray";

        List<JourneyRecommendation.JourneyStep> steps = buildSteps(sp.getPath());
        List<JourneyRecommendation.MapPoint> maps = buildMapPoints(
                sp.getPath(), source.getId(), destination.getId());

        return JourneyRecommendation.builder()
                .rank(rank)
                .title(title)
                .subtitle(subtitle)
                .tagline(tagline)
                .matchPercent(sp.getTotalScore())
                .matchLabel(matchLabel)
                .matchColor(matchColor)
                .scoreFactors(sp.getScoreFactors())
                .totalStops(sp.getTotalStops())
                .totalInterchanges(sp.getInterchanges())
                .estimatedWalkingMeters(sp.getWalkingMeters())
                .estimatedTimeMinutes(estimateTime(sp.getTotalStops(), sp.getInterchanges()))
                .steps(steps)
                .mapPoints(maps)
                .whyReasons(buildWhyReasons(sp))
                .tradeoffs(buildTradeoffs(sp))
                .build();
    }

    private String buildTitle(ScoredPath sp, int rank) {
        if (rank == 1) {
            if (sp.getInterchanges() == 0) {
                return "Direct Route";
            }
            if (sp.getWalkingMeters() < 300) {
                return "Least Walking Route";
            }
            return "Best Match Route";
        }
        if (rank == 2) {
            if (sp.getSpeedScore() >= 80) {
                return "Fastest Route";
            }
            return "Alternative Route";
        }
        return "Budget Route";
    }

    private String buildSubtitle(ScoredPath sp) {
        String interchange = sp.getInterchanges() == 0
                ? "no interchange"
                : sp.getInterchanges() + " interchange";
        return "Bus route, " + interchange;
    }

    private String buildTagline(ScoredPath sp) {
        if (sp.getInterchanges() == 0) {
            return "Easiest for first-timers, just one bus";
        }
        if (sp.getWalkingMeters() < 300) {
            return "Minimal walking from your location";
        }
        if (sp.getSpeedScore() >= 80) {
            return "Gets you there the quickest";
        }
        return "Budget-friendly option";
    }

    private List<String> buildWhyReasons(ScoredPath sp) {
        List<String> reasons = new ArrayList<>();
        if (sp.getInterchanges() == 0) {
            reasons.add("No bus change needed, board once and arrive directly");
        }
        if (sp.getWalkingMeters() < 400) {
            reasons.add("Stop is very close to your location (" + sp.getWalkingMeters() + "m walk)");
        }
        if (sp.getTotalStops() <= 8) {
            reasons.add("Short journey with only " + sp.getTotalStops() + " stops");
        }
        if (reasons.isEmpty()) {
            reasons.add("Balanced route covering your selected preferences");
        }
        return reasons;
    }

    private List<String> buildTradeoffs(ScoredPath sp) {
        List<String> tradeoffs = new ArrayList<>();
        if (sp.getInterchanges() > 0) {
            tradeoffs.add("Requires " + sp.getInterchanges() + " bus interchange(s)");
        }
        if (sp.getWalkingMeters() > 800) {
            tradeoffs.add("Longer walk to boarding stop (~" + sp.getWalkingMeters() + "m)");
        }
        if (sp.getTotalStops() > 15) {
            tradeoffs.add("Longer journey with " + sp.getTotalStops() + " total stops");
        }
        if (tradeoffs.isEmpty()) {
            tradeoffs.add("No significant tradeoffs for this route");
        }
        return tradeoffs;
    }

    private List<JourneyRecommendation.JourneyStep> buildSteps(List<GraphEdge> path) {
        List<JourneyRecommendation.JourneyStep> steps = new ArrayList<>();
        if (path.isEmpty()) {
            return steps;
        }

        int stepNum = 1;
        String boardAt = getStopName(path.get(0).getFromStopId());
        String currentRoute = path.get(0).getRouteNumber();
        int stopsCount = 1;

        for (int i = 1; i < path.size(); i++) {
            GraphEdge edge = path.get(i);
            GraphEdge prev = path.get(i - 1);
            boolean changed = !edge.getRouteNumber().equals(currentRoute);

            if (changed) {
                String alightAt = getStopName(prev.getToStopId());
                steps.add(JourneyRecommendation.JourneyStep.builder()
                        .stepNumber(stepNum++)
                        .routeNumber(prev.getRouteNumber())
                        .routeName(prev.getRouteName())
                        .boardAt(boardAt)
                        .alightAt(alightAt)
                        .stopsToRide(stopsCount)
                        .isInterchange(true)
                        .instruction(String.format(
                                "Board route %s at %s, ride %d stop%s, and get off at %s. Interchange here.",
                                prev.getRouteNumber(),
                                boardAt,
                                stopsCount,
                                stopsCount > 1 ? "s" : "",
                                alightAt
                        ))
                        .build());
                boardAt = alightAt;
                currentRoute = edge.getRouteNumber();
                stopsCount = 1;
            } else {
                stopsCount++;
            }
        }

        GraphEdge last = path.get(path.size() - 1);
        String finalStop = getStopName(last.getToStopId());
        steps.add(JourneyRecommendation.JourneyStep.builder()
                .stepNumber(stepNum)
                .routeNumber(last.getRouteNumber())
                .routeName(last.getRouteName())
                .boardAt(boardAt)
                .alightAt(finalStop)
                .stopsToRide(stopsCount)
                .isInterchange(false)
                .instruction(String.format(
                        "Board route %s at %s, ride %d stop%s, and get off at %s. You have arrived.",
                        last.getRouteNumber(),
                        boardAt,
                        stopsCount,
                        stopsCount > 1 ? "s" : "",
                        finalStop
                ))
                .build());

        return steps;
    }

    private List<JourneyRecommendation.MapPoint> buildMapPoints(
            List<GraphEdge> path, Long sourceId, Long destId) {
        List<JourneyRecommendation.MapPoint> points = new ArrayList<>();
        Set<Long> interchangeIds = new HashSet<>();

        for (int i = 1; i < path.size(); i++) {
            if (!path.get(i).getRouteNumber().equals(path.get(i - 1).getRouteNumber())) {
                interchangeIds.add(path.get(i - 1).getToStopId());
            }
        }

        stopRepository.findById(sourceId).ifPresent(s -> points.add(
                JourneyRecommendation.MapPoint.builder()
                        .stopName(s.getStopName())
                        .latitude(s.getLatitude())
                        .longitude(s.getLongitude())
                        .isSource(true)
                        .build()));

        for (GraphEdge edge : path) {
            if (edge.getToStopId().equals(destId)) {
                continue;
            }
            stopRepository.findById(edge.getToStopId()).ifPresent(s -> points.add(
                    JourneyRecommendation.MapPoint.builder()
                            .stopName(s.getStopName())
                            .latitude(s.getLatitude())
                            .longitude(s.getLongitude())
                            .isInterchange(interchangeIds.contains(s.getId()))
                            .build()));
        }

        stopRepository.findById(destId).ifPresent(s -> points.add(
                JourneyRecommendation.MapPoint.builder()
                        .stopName(s.getStopName())
                        .latitude(s.getLatitude())
                        .longitude(s.getLongitude())
                        .isDestination(true)
                        .build()));

        return points;
    }

    private Map<Long, List<GraphEdge>> buildGraph() {
        List<RouteStop> all = routeStopRepository.findAllWithRouteAndStop();
        Map<Long, List<RouteStop>> byRoute = all.stream().collect(
                Collectors.groupingBy(rs -> rs.getRoute().getId(),
                        Collectors.collectingAndThen(Collectors.toList(), list -> {
                            list.sort(Comparator.comparingInt(RouteStop::getStopSequence));
                            return list;
                        })));

        Map<Long, List<GraphEdge>> graph = new HashMap<>();
        for (List<RouteStop> stops : byRoute.values()) {
            for (int i = 0; i < stops.size() - 1; i++) {
                RouteStop cur = stops.get(i);
                RouteStop nxt = stops.get(i + 1);
                Long from = cur.getStop().getId();
                Long to = nxt.getStop().getId();

                GraphEdge fwd = new GraphEdge(
                        from,
                        to,
                        cur.getRoute().getId(),
                        cur.getRoute().getRouteNumber(),
                        cur.getRoute().getRouteName()
                );
                GraphEdge rev = new GraphEdge(
                        to,
                        from,
                        cur.getRoute().getId(),
                        cur.getRoute().getRouteNumber(),
                        cur.getRoute().getRouteName()
                );

                graph.computeIfAbsent(from, k -> new ArrayList<>()).add(fwd);
                graph.computeIfAbsent(to, k -> new ArrayList<>()).add(rev);
            }
        }
        return graph;
    }

    private int countInterchanges(List<GraphEdge> path) {
        int count = 0;
        for (int i = 1; i < path.size(); i++) {
            if (!path.get(i).getRouteNumber().equals(path.get(i - 1).getRouteNumber())) {
                count++;
            }
        }
        return count;
    }

    private int estimateTime(int stops, int interchanges) {
        return (stops * 3) + (interchanges * 5) + 5;
    }

    private int estimateWalkingMeters(JourneyPlanRequest request, Stop source) {
        if (request.getUserLatitude() == null || request.getUserLongitude() == null) {
            return 400;
        }
        double latDiff = Math.abs(request.getUserLatitude() - source.getLatitude());
        double lngDiff = Math.abs(request.getUserLongitude() - source.getLongitude());
        return (int) ((latDiff + lngDiff) * 111000);
    }

    private String getStopName(Long id) {
        return stopRepository.findById(id).map(Stop::getStopName).orElse("Unknown");
    }

    @lombok.Data
    @lombok.Builder
    static class ScoredPath {
        List<GraphEdge> path;
        int totalScore;
        int walkScore;
        int interchangeScore;
        int speedScore;
        int interchanges;
        int totalStops;
        int walkingMeters;
        List<JourneyRecommendation.ScoreFactor> scoreFactors;
    }
}
