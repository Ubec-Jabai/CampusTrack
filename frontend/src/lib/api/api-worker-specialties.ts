import { apiClient } from "./api-client";
import type { PageResponse } from "@/types/page";
import type { Specialty } from "@/types/specialty";
import type {
  CreateWorkerSpecialtyRequestDto,
  UpdateWorkerSpecialtyRequestDto,
  WorkerSpecialtyResponseDto,
} from "@/types/worker-specialty";

const WORKER_SPECIALTIES_PAGE_SIZE = 100;

export async function getWorkerSpecialties(
  userId: number
): Promise<WorkerSpecialtyResponseDto[]> {
  const result = await apiClient.get<PageResponse<WorkerSpecialtyResponseDto>>(
    `/api/worker-specialties/search?userId=${userId}&size=${WORKER_SPECIALTIES_PAGE_SIZE}`
  );
  return result.content;
}

export async function createWorkerSpecialty(
  data: CreateWorkerSpecialtyRequestDto
): Promise<WorkerSpecialtyResponseDto> {
  return apiClient.post<WorkerSpecialtyResponseDto>(
    "/api/worker-specialties",
    data
  );
}

export async function updateWorkerSpecialty(
  userId: number,
  specialty: Specialty,
  data: UpdateWorkerSpecialtyRequestDto
): Promise<WorkerSpecialtyResponseDto> {
  return apiClient.patch<WorkerSpecialtyResponseDto>(
    `/api/worker-specialties/${userId}/${specialty}`,
    data
  );
}

export async function deleteWorkerSpecialty(
  userId: number,
  specialty: Specialty
): Promise<void> {
  return apiClient.delete<void>(
    `/api/worker-specialties/${userId}/${specialty}`
  );
}

export const workerSpecialtiesApi = {
  getWorkerSpecialties,
  createWorkerSpecialty,
  updateWorkerSpecialty,
  deleteWorkerSpecialty,
};

export default workerSpecialtiesApi;
