package com.jabai.campustrack.Models;

import com.jabai.campustrack.Models.Enums.Department;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.Generated;

@Entity
@Table(name = "user_profiles")
public class UserProfile {
    @Id
    @Column(name = "user_id")
    private Long id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "created_at", updatable = false, insertable = false)
    @Generated
    private LocalDateTime createdAt;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "middle_name", length = 100)
    private String middleName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(name = "suffix", length = 20)
    private String suffix;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "student_number", length = 50, unique = true)
    private String studentNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "department", length = 100)
    private Department department;

    @Column(name = "avatar_path", length = 500)
    private String avatarPath;

    @Column(name = "available")
    private Boolean available;

    @Column(name = "last_assigned_at")
    private LocalDateTime lastAssignedAt;

    protected UserProfile() {}

    public UserProfile(User user) {
        this.user = user;
    }

    // Getters
    public Long getId() { return id; }
    public User getUser() { return user; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getFirstName() { return firstName; }
    public String getMiddleName() { return middleName; }
    public String getLastName() { return lastName; }
    public String getSuffix() { return suffix; }
    public String getPhone() { return phone; }
    public String getStudentNumber() { return studentNumber; }
    public Department getDepartment() { return department; }
    public String getAvatarPath() { return avatarPath; }
    public Boolean getAvailable() { return available; }
    public LocalDateTime getLastAssignedAt() { return lastAssignedAt; }

    // Setters
    public void setUser(User user) { this.user = user; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setMiddleName(String middleName) { this.middleName = middleName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setSuffix(String suffix) { this.suffix = suffix; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setStudentNumber(String studentNumber) { this.studentNumber = studentNumber; }
    public void setDepartment(Department department) { this.department = department; }
    public void setAvatarPath(String avatarPath) { this.avatarPath = avatarPath; }
    public void setAvailable(Boolean available) { this.available = available; }
    public void setLastAssignedAt(LocalDateTime lastAssignedAt) { this.lastAssignedAt = lastAssignedAt; }
}
