import type { AuthRole } from "./auth.type";

export type AuthRoleDto =
  | AuthRole
  | {
      key: AuthRole;
      name?: string;
    };

export type AuthPermissionDto =
  | string
  | {
      key: string;
      name?: string;
    };

export type AuthUserDto = {
  id: string;

  name: string;

  nim?: string | null;
  email?: string | null;

  role: AuthRoleDto;

  permissions?: AuthPermissionDto[] | null;
};

export type UserDto = AuthUserDto;

export type NurseLoginRequestDto = {
  login_as: "nurse";
  nim: string;
  password: string;
};

export type AdminLoginRequestDto = {
  login_as: "admin";
  email: string;
  password: string;
};

export type LoginRequestDto = NurseLoginRequestDto | AdminLoginRequestDto;

export type LoginResponseDataDto = {
  user: AuthUserDto;

  access_token: string;
  refresh_token: string;

  token_type?: string;

  expires_in?: number | null;

  refresh_expires_in?: number | null;
};

export type LoginResponseDto = {
  success: boolean;

  message?: string;

  data: LoginResponseDataDto;
};

export type MeResponseDataDto =
  | AuthUserDto
  | {
      user: AuthUserDto;
    };

export type MeResponseDto = {
  success: boolean;

  message?: string;

  data: MeResponseDataDto;
};
