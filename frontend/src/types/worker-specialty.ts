import type { Specialty } from "./specialty";

export interface WorkerSpecialtyResponseDto {
  userId: number;
  specialty: Specialty;
}

export interface CreateWorkerSpecialtyRequestDto {
  userId: number;
  specialty: Specialty;
}

export interface UpdateWorkerSpecialtyRequestDto {
  specialty: Specialty;
}
