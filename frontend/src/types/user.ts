import { UserRole } from "./auth";
import type { Department } from "./department";

export interface CreateUserRequestDto {
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: string;
  phone?: string;
  studentNumber?: string;
  department?: Department;
  email: string;
  password: string;
  userRole: UserRole;
  available?: boolean;
}

export interface UpdateUserRequestDto {
  userRole?: UserRole;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  suffix?: string;
  phone?: string;
  password?: string;
  available?: boolean;
  lastAssignedAt?: string;
}

export interface SearchUserParams {
  firstName?: string;
  lastName?: string;
  email?: string;
  userRole?: UserRole;
  studentNumber?: string;
  department?: Department;
  from?: string;
  to?: string;
}
