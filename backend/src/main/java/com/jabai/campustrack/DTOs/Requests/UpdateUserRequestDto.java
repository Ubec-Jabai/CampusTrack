package com.jabai.campustrack.DTOs.Requests;

import com.jabai.campustrack.Models.Enums.UserRole;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class UpdateUserRequestDto {
  private UserRole userRole;

  @Pattern(regexp = ".*\\S.*", message = "First name must not be blank.")
  @Size(max = 100, message = "First name must be 100 characters or fewer.")
  private String firstName;

  @Size(max = 100, message = "Middle name must be 100 characters or fewer.")
  private String middleName;

  @Pattern(regexp = ".*\\S.*", message = "Last name must not be blank.")
  @Size(max = 100, message = "Last name must be 100 characters or fewer.")
  private String lastName;

  @Size(max = 20, message = "Suffix must be 20 characters or fewer.")
  private String suffix;

  @Size(max = 20, message = "Phone must be 20 characters or fewer.")
  private String phone;

  @Size(min = 8, message = "Password must be at least 8 characters.")
  private String password;

  private Boolean available;

  private LocalDateTime lastAssignedAt;

  public UpdateUserRequestDto() {}

  public UserRole getUserRole() { return userRole; }
  public void setUserRole(UserRole userRole) { this.userRole = userRole; }

  public String getFirstName() { return firstName; }
  public void setFirstName(String firstName) { this.firstName = firstName; }

  public String getMiddleName() { return middleName; }
  public void setMiddleName(String middleName) { this.middleName = middleName; }

  public String getLastName() { return lastName; }
  public void setLastName(String lastName) { this.lastName = lastName; }

  public String getSuffix() { return suffix; }
  public void setSuffix(String suffix) { this.suffix = suffix; }

  public String getPhone() { return phone; }
  public void setPhone(String phone) { this.phone = phone; }

  public String getPassword() { return password; }
  public void setPassword(String password) { this.password = password; }

  public Boolean getAvailable() { return available; }
  public void setAvailable(Boolean available) { this.available = available; }

  public LocalDateTime getLastAssignedAt() { return lastAssignedAt; }
  public void setLastAssignedAt(LocalDateTime lastAssignedAt) { this.lastAssignedAt = lastAssignedAt; }
}
