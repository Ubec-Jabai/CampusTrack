package com.jabai.campustrack.DTOs.Requests;

import com.jabai.campustrack.Models.Enums.IncidentCategory;
import jakarta.validation.constraints.*;

public class CreateIncidentRequestDto {
    @NotNull(message = "Room ID is required.")
    private final Long roomId;

    @NotNull(message = "Asset ID is required.")
    private final Long assetId;

    @NotNull(message = "Category is required.")
    private final IncidentCategory category;

    private final String description;

    @NotNull(message = "Safety hazard is required.")
    private final Boolean safetyHazard;

    @NotNull(message = "Operational impact is required.")
    private final Boolean operationalImpact;

    @Min(value = 1, message = "Affected area must be at least 1.")
    private final Integer affectedArea;

    private final Long reportedById;

    public CreateIncidentRequestDto(
            Long roomId,
            Long assetId,
            IncidentCategory category,
            String description,
            Boolean safetyHazard,
            Boolean operationalImpact,
            Integer affectedArea,
            Long reportedById
    ) {
        this.roomId = roomId;
        this.assetId = assetId;
        this.category = category;
        this.description = description;
        this.safetyHazard = safetyHazard;
        this.operationalImpact = operationalImpact;
        this.affectedArea = affectedArea;
        this.reportedById = reportedById;
    }

    // Getters
    public Long getRoomId() { return roomId; }
    public Long getAssetId() { return assetId; }
    public IncidentCategory getCategory() { return category; }
    public String getDescription() { return description; }
    public Boolean getSafetyHazard() { return safetyHazard; }
    public Boolean getOperationalImpact() { return operationalImpact; }
    public Integer getAffectedArea() { return affectedArea; }
    public Long getReportedById() { return reportedById; }
}
