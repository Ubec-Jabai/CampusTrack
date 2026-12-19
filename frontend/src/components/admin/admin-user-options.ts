import { UserRole } from "@/types/auth";
import { Specialty } from "@/types/specialty";

export interface UserOption<T extends string> {
  id: T;
  label: string;
}

export const USER_ROLE_OPTIONS: UserOption<UserRole>[] = [
  { id: UserRole.ADMIN, label: "Admin" },
  { id: UserRole.WORKER, label: "Worker" },
  { id: UserRole.STUDENT, label: "Student" },
];

export function isUserRole(value: string): value is UserRole {
  return USER_ROLE_OPTIONS.some((option) => option.id === value);
}

export const SPECIALTY_OPTIONS: UserOption<Specialty>[] = [
  { id: Specialty.ELECTRICAL, label: "Electrical" },
  { id: Specialty.PLUMBING, label: "Plumbing" },
  { id: Specialty.HVAC, label: "HVAC" },
  { id: Specialty.STRUCTURAL, label: "Structural" },
  { id: Specialty.NETWORK_IT, label: "Network and IT" },
  { id: Specialty.EQUIPMENT, label: "Equipment" },
  { id: Specialty.FURNITURE, label: "Furniture" },
  { id: Specialty.GENERAL, label: "General" },
];

export function isSpecialty(value: string): value is Specialty {
  return SPECIALTY_OPTIONS.some((option) => option.id === value);
}
