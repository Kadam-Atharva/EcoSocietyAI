package com.ecosocietyai.backend.controllers;


import com.ecosocietyai.backend.domain.entities.BuilderProfile;
import com.ecosocietyai.backend.services.BuilderProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/builder-profiles")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BuilderProfileController {
    private final BuilderProfileService builderProfileService;

    @GetMapping
    public ResponseEntity<List<BuilderProfile>> getAllProfiles() {
        return ResponseEntity.ok(builderProfileService.getAllProfiles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BuilderProfile> getProfileById(@PathVariable Long id) {
        return builderProfileService.getProfileById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<BuilderProfile> getProfileByUserId(@PathVariable Long userId) {
        return builderProfileService.getProfileByUserId(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/verified")
    public ResponseEntity<List<BuilderProfile>> getVerifiedProfiles() {
        return ResponseEntity.ok(builderProfileService.getVerifiedProfiles());
    }

    @PostMapping
    public ResponseEntity<BuilderProfile> createProfile(@RequestBody BuilderProfile profile) {
        return ResponseEntity.ok(builderProfileService.saveProfile(profile));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProfile(@PathVariable Long id) {
        builderProfileService.deleteProfile(id);
        return ResponseEntity.noContent().build();
    }
}
