package com.raahsetu.repository;

import com.raahsetu.entity.SavedRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedRouteRepository extends JpaRepository<SavedRoute, Long> {

    // Get all saved routes for a user, newest first
    List<SavedRoute> findByUserIdOrderBySavedAtDesc(Long userId);

    // Check if user already saved this source → dest pair
    boolean existsByUserIdAndSourceStopIdAndDestStopId(
            Long userId, Long sourceStopId, Long destStopId
    );

    // Find specific saved route by id and user (security check)
    Optional<SavedRoute> findByIdAndUserId(Long id, Long userId);

    // Count how many routes a user has saved
    int countByUserId(Long userId);
}
