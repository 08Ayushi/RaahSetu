package com.raahsetu.entity;

import lombok.*;

import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "routes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Route {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "route_number", nullable = false, length = 20)
    private String routeNumber;

    @Column(name = "route_name", nullable = false, length = 200)
    private String routeName;

    // Start stop of this route
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "start_stop_id", nullable = false)
    private Stop startStop;

    // End stop of this route
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "end_stop_id", nullable = false)
    private Stop endStop;

    @Column(name = "total_stops")
    @Builder.Default
    private Integer totalStops = 0;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    // All stops on this route in sequence order
    @OneToMany(mappedBy = "route", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @OrderBy("stopSequence ASC")
    @Builder.Default
    private List<RouteStop> routeStops = new ArrayList<>();

    @Column(name = "created_at", updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
