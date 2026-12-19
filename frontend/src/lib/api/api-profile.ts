import { apiClient } from "./api-client";
import type {
  UpdateUserPasswordRequestDto,
  UpdateUserProfileRequestDto,
  UpdateWorkerAvailabilityRequestDto,
  UserProfileResponseDto,
} from "@/types/profile";

export type {
  UpdateUserPasswordRequestDto,
  UpdateUserProfileRequestDto,
  UpdateWorkerAvailabilityRequestDto,
  UserProfileResponseDto,
};

export async function getProfile(): Promise<UserProfileResponseDto> {
  return apiClient.get<UserProfileResponseDto>("/api/profile/me");
}

export async function updateProfile(
  data: UpdateUserProfileRequestDto
): Promise<UserProfileResponseDto> {
  return apiClient.patch<UserProfileResponseDto>("/api/profile/me", data);
}

export async function updateAvailability(
  data: UpdateWorkerAvailabilityRequestDto
): Promise<UserProfileResponseDto> {
  return apiClient.patch<UserProfileResponseDto>(
    "/api/profile/me/availability",
    data
  );
}

export async function changePassword(
  data: UpdateUserPasswordRequestDto
): Promise<UserProfileResponseDto> {
  return apiClient.patch<UserProfileResponseDto>(
    "/api/profile/me/change-password",
    data
  );
}

export async function deleteAccount(): Promise<void> {
  return apiClient.delete<void>("/api/profile/me");
}

export const profileApi = {
  getProfile,
  updateProfile,
  updateAvailability,
  changePassword,
  deleteAccount,
};

export default profileApi;

// Usage:
// const profile = await profileApi.getProfile();
// const updated = await profileApi.updateProfile({ firstName: "Jane", lastName: "Doe", email: "jane@example.com" });
// await profileApi.changePassword({ currentPassword: "oldPass", password: "newPassword123", passwordConfirmation: "newPassword123" });
// await profileApi.deleteAccount();
