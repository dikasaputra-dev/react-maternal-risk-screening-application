import { getMeApi, loginApi } from "@/api/auth.api";
import { ApiError } from "@/types/api-error.type";

import {
  mapLoginResponseDtoToLoginResult,
  mapMeResponseDtoToAuthUser,
} from "../mapper/auth.mapper";
import type { LoginRequestDto, LoginResponseDto } from "../types/auth.dto";
import type {
  AuthUser,
  LoginFormValues,
  LoginPayload,
  LoginResult,
} from "../types/auth.type";

const USE_AUTH_MOCK = import.meta.env.VITE_USE_AUTH_MOCK === "true";

const MOCK_DELAY_MS = 500;

const MOCK_NURSE = {
  nim: "10122001",
  password: "password",
};

const MOCK_ADMIN = {
  email: "admin@maternitycare.id",
  password: "password",
};

function delay(milliseconds: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

export function buildLoginPayload(values: LoginFormValues): LoginPayload {
  const identifier = values.identifier.trim();

  if (values.loginAs === "nurse") {
    return {
      loginAs: "nurse",
      nim: identifier,
      password: values.password,
    };
  }

  return {
    loginAs: "admin",
    email: identifier.toLowerCase(),
    password: values.password,
  };
}

function mapLoginPayloadToDto(payload: LoginPayload): LoginRequestDto {
  if (payload.loginAs === "nurse") {
    return {
      login_as: "nurse",
      nim: payload.nim,
      password: payload.password,
    };
  }

  return {
    login_as: "admin",
    email: payload.email,
    password: payload.password,
  };
}

function createMockNurseResponse(): LoginResponseDto {
  return {
    success: true,

    message: "Login nurse berhasil.",

    data: {
      user: {
        id: "nurse-1",

        name: "Rina Nuraini",

        nim: MOCK_NURSE.nim,

        email: "rina.nuraini@example.com",

        role: "nurse",

        permissions: [
          "view_dashboard",

          "view_patients",
          "create_patients",

          "view_screenings",
          "create_screenings",

          "view_own_history",

          "view_reports",
          "print_reports",

          "view_profile",
          "change_password",
        ],
      },

      access_token: "mock-nurse-access-token",

      refresh_token: "mock-nurse-refresh-token",

      token_type: "Bearer",

      expires_in: 3600,

      refresh_expires_in: 604800,
    },
  };
}

function createMockAdminResponse(): LoginResponseDto {
  return {
    success: true,

    message: "Login admin berhasil.",

    data: {
      user: {
        id: "admin-1",

        name: "Administrator",

        nim: null,

        email: MOCK_ADMIN.email,

        role: "admin",

        permissions: [
          "view_dashboard",

          "view_patients",
          "create_patients",
          "update_patients",
          "delete_patients",

          "view_screenings",
          "create_screenings",

          "view_history",

          "view_reports",
          "print_reports",
          "export_reports",

          "view_students",
          "create_students",
          "update_students",
          "deactivate_students",
          "reset_student_password",

          "view_profile",
          "change_password",
        ],
      },

      access_token: "mock-admin-access-token",

      refresh_token: "mock-admin-refresh-token",

      token_type: "Bearer",

      expires_in: 3600,

      refresh_expires_in: 604800,
    },
  };
}

async function mockLogin(payload: LoginRequestDto): Promise<LoginResponseDto> {
  await delay(MOCK_DELAY_MS);

  if (payload.login_as === "nurse") {
    const credentialsValid =
      payload.nim === MOCK_NURSE.nim &&
      payload.password === MOCK_NURSE.password;

    if (!credentialsValid) {
      throw new ApiError({
        kind: "validation",

        status: 422,

        code: "INVALID_NURSE_CREDENTIALS",

        message: "NIM atau password tidak sesuai.",

        fieldErrors: {
          nim: ["Periksa kembali NIM dan password."],
        },

        retryable: false,
      });
    }

    return createMockNurseResponse();
  }

  const credentialsValid =
    payload.email.toLowerCase() === MOCK_ADMIN.email &&
    payload.password === MOCK_ADMIN.password;

  if (!credentialsValid) {
    throw new ApiError({
      kind: "validation",

      status: 422,

      code: "INVALID_ADMIN_CREDENTIALS",

      message: "Email atau password tidak sesuai.",

      fieldErrors: {
        email: ["Periksa kembali email dan password."],
      },

      retryable: false,
    });
  }

  return createMockAdminResponse();
}

export async function loginUser(values: LoginFormValues): Promise<LoginResult> {
  const payload = buildLoginPayload(values);

  const requestDto = mapLoginPayloadToDto(payload);

  const responseDto = USE_AUTH_MOCK
    ? await mockLogin(requestDto)
    : await loginApi(requestDto);

  return mapLoginResponseDtoToLoginResult(responseDto);
}

export async function getCurrentAuthUser(): Promise<AuthUser> {
  const response = await getMeApi();

  return mapMeResponseDtoToAuthUser(response);
}

/*
 * Compatibility aliases.
 */
export const loginService = loginUser;

export const fetchCurrentUser = getCurrentAuthUser;
