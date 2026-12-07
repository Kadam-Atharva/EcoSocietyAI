package com.ecosocietyai.backend.services;

import com.ecosocietyai.backend.domain.entities.BuilderProfile;
import com.ecosocietyai.backend.repositories.BuilderProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BuilderProfileService {
    private final BuilderProfileRepository builderProfileRepository;

    public List<BuilderProfile> getAllProfiles() {
        return builderProfileRepository.findAll();
    }

    public Optional<BuilderProfile> getProfileById(Long id) {
        return builderProfileRepository.findById(id);
    }

    public Optional<BuilderProfile> getProfileByUserId(Long userId) {
        return builderProfileRepository.findByUser_UserId(userId);
    }

    public Optional<BuilderProfile> getProfileByReraNumber(String reraNumber) {
        return builderProfileRepository.findByReraRegistrationNumber(reraNumber);
    }

    public List<BuilderProfile> getVerifiedProfiles() {
        return builderProfileRepository.findByIsVerified(true);
    }

    public BuilderProfile saveProfile(BuilderProfile profile) {
        return builderProfileRepository.save(profile);
    }

    public void deleteProfile(Long id) {
        builderProfileRepository.deleteById(id);
    }
}
