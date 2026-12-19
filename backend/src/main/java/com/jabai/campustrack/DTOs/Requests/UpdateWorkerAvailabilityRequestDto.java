package com.jabai.campustrack.DTOs.Requests;

import jakarta.validation.constraints.NotNull;

public class UpdateWorkerAvailabilityRequestDto {
  @NotNull(message = "Availability is required.")
  private Boolean available;

  public UpdateWorkerAvailabilityRequestDto() {}

  public Boolean getAvailable() { return available; }
  public void setAvailable(Boolean available) { this.available = available; }
}
