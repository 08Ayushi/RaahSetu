package com.raahsetu.service;

import com.raahsetu.dto.request.ChangePasswordRequest;
import com.raahsetu.dto.request.SavedRouteRequest;
import com.raahsetu.dto.request.UpdateProfileRequest;
import com.raahsetu.dto.response.ProfileResponse;
import com.raahsetu.dto.response.SavedRouteResponse;
import com.raahsetu.entity.SavedRoute;
import com.raahsetu.entity.Stop;
import com.raahsetu.entity.User;
import com.raahsetu.repository.SavedRouteRepository;
import com.raahsetu.repository.StopRepository;
import com.raahsetu.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final SavedRouteRepository savedRouteRepository;
    private final StopRepository stopRepository;
    private final PasswordEncoder passwordEncoder;

    // -----------------------------------------------
    // Get logged-in user's profile
    // -----------------------------------------------
    public ProfileResponse getProfile(String email) {
        User user = getUserByEmail(email);
        int savedCount = savedRouteRepository.countByUserId(user.getId());
        return ProfileResponse.from(user, savedCount);
    }

    // -----------------------------------------------
    // Update name
    // -----------------------------------------------
    public ProfileResponse updateProfile(String email, UpdateProfileRequest request) {
        log.info("Updating profile for: {}", email);

        User user = getUserByEmail(email);
        user.setName(request.getName());
        User updated = userRepository.save(user);

        int savedCount = savedRouteRepository.countByUserId(user.getId());
        return ProfileResponse.from(updated, savedCount);
    }

    // -----------------------------------------------
    // Change password
    // -----------------------------------------------
    public void changePassword(String email, ChangePasswordRequest request) {
        log.info("Changing password for: {}", email);

        // Confirm new and confirm match
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("New password and confirm password do not match");
        }

        User user = getUserByEmail(email);

        // Verify current password is correct
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        log.info("Password changed successfully for: {}", email);
    }

    // -----------------------------------------------
    // Get all saved routes for logged-in user
    // -----------------------------------------------
    public List<SavedRouteResponse> getSavedRoutes(String email) {
        User user = getUserByEmail(email);
        return savedRouteRepository.findByUserIdOrderBySavedAtDesc(user.getId())
                .stream()
                .map(SavedRouteResponse::from)
                .collect(Collectors.toList());
    }

    // -----------------------------------------------
    // Save a route to favourites
    // -----------------------------------------------
    public SavedRouteResponse saveRoute(String email, SavedRouteRequest request) {
        log.info("Saving route for user: {}", email);

        User user = getUserByEmail(email);

        // Prevent duplicate saves
        if (savedRouteRepository.existsByUserIdAndSourceStopIdAndDestStopId(
                user.getId(), request.getSourceStopId(), request.getDestStopId())) {
            throw new RuntimeException("You have already saved this route");
        }

        Stop sourceStop = stopRepository.findById(request.getSourceStopId())
                .orElseThrow(() -> new RuntimeException(
                        "Source stop not found: " + request.getSourceStopId()
                ));

        Stop destStop = stopRepository.findById(request.getDestStopId())
                .orElseThrow(() -> new RuntimeException(
                        "Destination stop not found: " + request.getDestStopId()
                ));

        // Auto-generate label if user didn't provide one
        String label = (request.getLabel() != null && !request.getLabel().isBlank())
                ? request.getLabel()
                : sourceStop.getStopName() + " → " + destStop.getStopName();

        SavedRoute savedRoute = SavedRoute.builder()
                .user(user)
                .sourceStop(sourceStop)
                .destStop(destStop)
                .label(label)
                .build();

        SavedRoute saved = savedRouteRepository.save(savedRoute);
        log.info("Route saved with id: {}", saved.getId());
        return SavedRouteResponse.from(saved);
    }

    // -----------------------------------------------
    // Delete a saved route (only owner can delete)
    // -----------------------------------------------
    public void deleteSavedRoute(String email, Long savedRouteId) {
        log.info("Deleting saved route {} for user: {}", savedRouteId, email);

        User user = getUserByEmail(email);

        SavedRoute savedRoute = savedRouteRepository
                .findByIdAndUserId(savedRouteId, user.getId())
                .orElseThrow(() -> new RuntimeException(
                        "Saved route not found or does not belong to you"
                ));

        savedRouteRepository.delete(savedRoute);
        log.info("Saved route {} deleted", savedRouteId);
    }

    // -----------------------------------------------
    // Private helper — fetch user or throw
    // -----------------------------------------------
    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }
}
