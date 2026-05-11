package com.raahsetu.dto.response;

import com.raahsetu.entity.User;
import com.raahsetu.enums.Gender;
import com.raahsetu.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private Gender gender;
    private Role role;
    private LocalDateTime createdAt;
    private int totalSavedRoutes;     // shown on profile page

    public static ProfileResponse from(User user, int savedRoutesCount) {
        return ProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .gender(user.getGender())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .totalSavedRoutes(savedRoutesCount)
                .build();
    }
}
