import { UserRole } from "./auth";
import type { Department } from "./department";

export interface ProfileDto {
  firstName: string;
  middleName: string | null;
  lastName: string;
  suffix: string | null;
  phone: string | null;
  studentNumber: string | null;
  department: Department | null;
  avatarPath: string | null;
  available: boolean | null;
  lastAssignedAt: string | null;
  createdAt: string;
}

export interface UpdateWorkerAvailabilityRequestDto {
  available: boolean;
}

export interface UpdateUserProfileRequestDto {
  avatarPath?: string;
  email?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  suffix?: string;
  phone?: string;
  studentNumber?: string;
  department?: Department | null;
}

export interface UpdateUserPasswordRequestDto {
  currentPassword: string;
  password: string;
  passwordConfirmation: string;
}

export interface UserProfileResponseDto {
  id: number;
  email: string;
  userRole: UserRole;
  createdAt: string;
  profile: ProfileDto | null;
}
