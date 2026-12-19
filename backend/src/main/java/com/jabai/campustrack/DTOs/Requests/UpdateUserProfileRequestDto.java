package com.jabai.campustrack.DTOs.Requests;

import com.jabai.campustrack.Models.Enums.Department;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class UpdateUserProfileRequestDto {
  @Pattern(regexp = ".*\\S.*", message = "Email must not be blank.")
  @Email(message = "Please enter a valid email.")
  @Size(max = 100, message = "Email must be 100 characters or fewer.")
  private String email;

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

  @Size(max = 50, message = "Student number must be 50 characters or fewer.")
  private String studentNumber;

  private Department department;
  private boolean departmentSpecified;

  @Size(max = 500, message = "Avatar path must be 500 characters or fewer.")
  private String avatarPath;

  public UpdateUserProfileRequestDto() {}

  public String getEmail() { return email; }
  public void setEmail(String email) { this.email = email; }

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

  public String getStudentNumber() { return studentNumber; }
  public void setStudentNumber(String studentNumber) { this.studentNumber = studentNumber; }

  public Department getDepartment() { return department; }
  public boolean hasDepartmentSpecified() { return departmentSpecified; }

  public void setDepartment(Department department) {
    this.department = department;
    this.departmentSpecified = true;
  }

  public String getAvatarPath() { return avatarPath; }
  public void setAvatarPath(String avatarPath) { this.avatarPath = avatarPath; }
}
