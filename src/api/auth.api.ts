import { apiClient } from "./client";

import type {
  LoginRequestDto,
  LoginResponseDto,
  MeResponseDto,
} from "@/features/auth/types/auth.dto";

export async function loginApi(
  payload: LoginRequestDto,
): Promise<LoginResponseDto> {
  const response = await apiClient.post<LoginResponseDto>(
    "/api/auth/login",
    payload,
    {
      skipAuthRefresh: true,
    },
  );

  return response.data;
}

export async function getMeApi(): Promise<MeResponseDto> {
  const response = await apiClient.get<MeResponseDto>("/api/auth/me");

  return response.data;
}

/*
 * Compatibility aliases.
 */
export const login = loginApi;

export const getMe = getMeApi;

export const getCurrentUser = getMeApi;
