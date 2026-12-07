package com.ecosocietyai.backend.domain.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@Builder
@Table(name = "builder_profiles")
@AllArgsConstructor
@NoArgsConstructor
public class BuilderProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "builder_id")
    private Long builderId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "company_name", nullable = false)
    private String companyName;

    @Column(name = "rera_registration_number", unique = true)
    private String reraRegistrationNumber;

    @Column(name = "corporate_address")
    private String corporateAddress;

    @Column(name = "is_verified")
    private Boolean isVerified;
}
