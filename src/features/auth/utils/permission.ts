type PermissionUser =
  | {
      role?:
        | string
        | {
            key?: string;
            name?: string;
          }
        | null;

      permissions?: Array<
        | string
        | {
            key?: string;
            name?: string;
          }
      > | null;
    }
  | null
  | undefined;

export function getUserRole(user: PermissionUser): string | null {
  const role = user?.role;

  if (typeof role === "string") {
    const normalizedRole = role.trim();

    return normalizedRole || null;
  }

  if (role && typeof role === "object") {
    if (typeof role.key === "string" && role.key.trim()) {
      return role.key.trim();
    }

    if (typeof role.name === "string" && role.name.trim()) {
      return role.name.trim().toLowerCase();
    }
  }

  return null;
}

export function getUserPermissions(user: PermissionUser): string[] {
  const permissions = user?.permissions;

  if (!Array.isArray(permissions)) {
    return [];
  }

  return Array.from(
    new Set(
      permissions
        .map((permission) => {
          if (typeof permission === "string") {
            return permission.trim();
          }

          if (typeof permission.key === "string" && permission.key.trim()) {
            return permission.key.trim();
          }

          if (typeof permission.name === "string" && permission.name.trim()) {
            return permission.name.trim();
          }

          return "";
        })
        .filter(Boolean),
    ),
  );
}

export function hasRole(
  user: PermissionUser,
  allowedRoles: string | string[],
): boolean {
  const userRole = getUserRole(user);

  if (!userRole) {
    return false;
  }

  const normalizedAllowedRoles = Array.isArray(allowedRoles)
    ? allowedRoles
    : [allowedRoles];

  return normalizedAllowedRoles.includes(userRole);
}

export function hasPermission(
  user: PermissionUser,
  permission: string,
): boolean {
  return getUserPermissions(user).includes(permission);
}

export function hasEveryPermission(
  user: PermissionUser,
  permissions: string[],
): boolean {
  if (permissions.length === 0) {
    return true;
  }

  const userPermissions = getUserPermissions(user);

  return permissions.every((permission) =>
    userPermissions.includes(permission),
  );
}

export function hasAnyPermission(
  user: PermissionUser,
  permissions: string[],
): boolean {
  if (permissions.length === 0) {
    return true;
  }

  const userPermissions = getUserPermissions(user);

  return permissions.some((permission) => userPermissions.includes(permission));
}
