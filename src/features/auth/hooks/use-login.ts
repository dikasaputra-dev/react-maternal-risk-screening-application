import { useMutation, useQueryClient } from "@tanstack/react-query";

import { loginUser } from "../services/auth.service";
import type { LoginFormValues, LoginResult } from "../types/auth.type";
import { saveAuthSession } from "../utils/auth-storage";

function getExpiryTimestamp(seconds: number | null, now: number) {
  if (seconds === null || seconds <= 0) {
    return undefined;
  }

  return now + seconds * 1000;
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<LoginResult, unknown, LoginFormValues>({
    mutationFn: loginUser,

    onSuccess: (result) => {
      const now = Date.now();

      queryClient.clear();

      saveAuthSession({
        user: {
          id: result.user.id,

          username: result.user.name,

          email: result.user.email,

          role: result.user.role,

          permissions: result.user.permissions,
        },

        accessToken: result.tokens.accessToken,

        refreshToken: result.tokens.refreshToken,

        accessTokenExpiresAt: getExpiryTimestamp(
          result.tokens.expiresInSeconds,
          now,
        ),

        refreshTokenExpiresAt: getExpiryTimestamp(
          result.tokens.refreshExpiresInSeconds,
          now,
        ),
      });
    },
  });
}
