package com.jabai.campustrack.Controllers;

import com.jabai.campustrack.DTOs.Requests.CreateIncidentRequestDto;
import com.jabai.campustrack.DTOs.Requests.SearchIncidentRequestDto;
import com.jabai.campustrack.DTOs.Requests.UpdateIncidentRequestDto;
import com.jabai.campustrack.DTOs.Responses.IncidentPhotoResponseDto;
import com.jabai.campustrack.DTOs.Responses.IncidentResponseDto;
import com.jabai.campustrack.Services.IncidentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * <h1>IncidentController: JOHN LOUIE </h1>
 *
 * <p>JADE: Palihug lang ko ug follow up sa mga user roles ari</p>
 */
@RestController
@RequestMapping("/api/incidents")
public class IncidentController {
  private final IncidentService incidentService;

  public IncidentController(IncidentService incidentService) {
    this.incidentService = incidentService;
  }

  // Create
  // admin can report for anyone, others can only report under their own account - CHRIS CHAN
  @PreAuthorize("hasRole('ADMIN') or (hasAnyRole('WORKER', 'STUDENT') and (#request.reportedById == null or #request.reportedById.toString() == authentication.name))")
  @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<IncidentResponseDto> createIncident(
          Authentication authentication,
          @Valid @RequestPart("incident") CreateIncidentRequestDto request,
          @RequestPart("image") MultipartFile image) {
    return ResponseEntity.status(HttpStatus.CREATED)
            .body(incidentService.createIncident(request, image, Long.parseLong(authentication.getName())));
  }

  // Read all
  @PreAuthorize("hasAnyRole('ADMIN', 'WORKER', 'STUDENT')")
  @GetMapping
  public ResponseEntity<Page<IncidentResponseDto>> getIncidents(Authentication authentication, @PageableDefault(size = 20) Pageable pageable) {
    return ResponseEntity.ok(incidentService.getIncidents(pageable, Long.parseLong(authentication.getName())));
  }

  // Search
  @PreAuthorize("hasAnyRole('ADMIN', 'WORKER', 'STUDENT')")
  @GetMapping("/search")
  public ResponseEntity<Page<IncidentResponseDto>> searchIncidents(Authentication authentication, @Valid SearchIncidentRequestDto request, @PageableDefault(size = 20) Pageable pageable) {
    return ResponseEntity.ok(incidentService.searchIncidents(request, pageable, Long.parseLong(authentication.getName())));
  }

  // Read
  @PreAuthorize("hasAnyRole('ADMIN', 'WORKER') or (hasRole('STUDENT') and @incidentService.isOwner(#id, authentication.name))")
  @GetMapping("/{id}")
  public ResponseEntity<IncidentResponseDto> getIncident(@PathVariable Long id) {
    return ResponseEntity.ok(incidentService.getIncident(id));
  }

  // Read photo link
  @PreAuthorize("hasAnyRole('ADMIN', 'WORKER') or (hasRole('STUDENT') and @incidentService.isOwner(#id, authentication.name))")
  @GetMapping("/{id}/photo")
  public ResponseEntity<IncidentPhotoResponseDto> getIncidentPhoto(Authentication authentication, @PathVariable Long id) {
    return ResponseEntity.ok(incidentService.getIncidentPhoto(id, Long.parseLong(authentication.getName())));
  }

  // Update
  // admin, the owner of the incident, or the worker assigned to it - CHRIS CHAN
  @PreAuthorize("hasRole('ADMIN') or (hasAnyRole('WORKER', 'STUDENT') and #request.assignedToId == null and (@incidentService.isOwner(#id, authentication.name) or @incidentService.isAssignedWorker(#id, authentication.name)))")
  @PatchMapping("/{id}")
  public ResponseEntity<IncidentResponseDto> updateIncident(Authentication authentication, @PathVariable Long id, @Valid @RequestBody UpdateIncidentRequestDto request) {
    return ResponseEntity.ok(incidentService.updateIncident(id, request, Long.parseLong(authentication.getName())));
  }

  // Delete
  // admin or the owner of the incident only- CHRIS CHAN
  @PreAuthorize("hasRole('ADMIN') or (hasAnyRole('WORKER', 'STUDENT') and @incidentService.isOwner(#id, authentication.name))")
  @DeleteMapping("/{id}")
  public ResponseEntity<Void> deleteIncident(Authentication authentication, @PathVariable Long id) {
    incidentService.deleteIncident(id, Long.parseLong(authentication.getName()));
    return ResponseEntity.noContent().build();
  }
}