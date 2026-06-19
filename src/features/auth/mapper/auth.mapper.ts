import type {
  AuthPermissionDto,
  AuthRoleDto,
  AuthUserDto,
  LoginResponseDto,
  MeResponseDto,
} from "../types/auth.dto";
import type {
  AuthPermission,
  AuthRole,
  AuthUser,
  LoginResult,
} from "../types/auth.type";

function normalizeRole(role: AuthRoleDto): AuthRole {
  const roleKey = typeof role === "string" ? role : role.key;

  if (roleKey !== "nurse" && roleKey !== "admin") {
    throw new Error("Role user tidak didukung oleh aplikasi.");
  }

  return roleKey;
}

function normalizePermission(
  permission: AuthPermissionDto,
): AuthPermission | null {
  if (typeof permission === "string") {
    const normalizedPermission = permission.trim();

    return normalizedPermission || null;
  }

  const permissionKey = permission.key?.trim();

  return permissionKey || null;
}

function normalizePermissions(
  permissions: AuthPermissionDto[] | null | undefined,
): AuthPermission[] {
  if (!Array.isArray(permissions)) {
    return [];
  }

  return Array.from(
    new Set(
      permissions
        .map(normalizePermission)
        .filter((permission): permission is string => Boolean(permission)),
    ),
  );
}

export function mapAuthUserDtoToAuthUser(dto: AuthUserDto): AuthUser {
  return {
    id: dto.id,

    name: dto.name,

    nim: typeof dto.nim === "string" ? dto.nim : null,

    email: typeof dto.email === "string" ? dto.email : null,

    role: normalizeRole(dto.role),

    permissions: normalizePermissions(dto.permissions),
  };
}

export function mapLoginResponseDtoToLoginResult(
  dto: LoginResponseDto,
): LoginResult {
  return {
    user: mapAuthUserDtoToAuthUser(dto.data.user),

    tokens: {
      accessToken: dto.data.access_token,

      refreshToken: dto.data.refresh_token,

      tokenType: dto.data.token_type ?? "Bearer",

      expiresInSeconds:
        typeof dto.data.expires_in === "number" ? dto.data.expires_in : null,

      refreshExpiresInSeconds:
        typeof dto.data.refresh_expires_in === "number"
          ? dto.data.refresh_expires_in
          : null,
    },

    message: dto.message ?? "Login berhasil.",
  };
}

export function mapMeResponseDtoToAuthUser(dto: MeResponseDto): AuthUser {
  const userDto = "user" in dto.data ? dto.data.user : dto.data;

  return mapAuthUserDtoToAuthUser(userDto);
}

/*
 * Compatibility aliases untuk kode lama
 * yang masih memakai nama mapper sebelumnya.
 */
export const mapUserDtoToUser = mapAuthUserDtoToAuthUser;

export const mapMeDtoToAuthUser = mapMeResponseDtoToAuthUser;
