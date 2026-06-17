import { useEffect, useRef } from "react";

import { useToast } from "@/components/ui/use-toast";

import {
  AUTH_FORBIDDEN_EVENT,
  AUTH_REFRESH_UNAVAILABLE_EVENT,
  type AuthForbiddenDetail,
  type AuthRefreshUnavailableDetail,
} from "../events/auth-events";

export function SecurityEventListener() {
  const { showToast } = useToast();

  const lastRefreshWarningAt = useRef(0);

  useEffect(() => {
    const handleForbidden = (event: Event) => {
      const customEvent = event as CustomEvent<AuthForbiddenDetail>;

      showToast({
        type: "error",

        title: "Akses ditolak",

        description:
          "Akun Anda tidak memiliki izin untuk menjalankan tindakan tersebut.",
      });

      void customEvent;
    };

    const handleRefreshUnavailable = (event: Event) => {
      const now = Date.now();

      if (now - lastRefreshWarningAt.current < 10_000) {
        return;
      }

      lastRefreshWarningAt.current = now;

      const customEvent = event as CustomEvent<AuthRefreshUnavailableDetail>;

      showToast({
        type: "warning",

        title: "Sesi belum dapat diperbarui",

        description: customEvent.detail.message,
      });
    };

    window.addEventListener(AUTH_FORBIDDEN_EVENT, handleForbidden);

    window.addEventListener(
      AUTH_REFRESH_UNAVAILABLE_EVENT,
      handleRefreshUnavailable,
    );

    return () => {
      window.removeEventListener(AUTH_FORBIDDEN_EVENT, handleForbidden);

      window.removeEventListener(
        AUTH_REFRESH_UNAVAILABLE_EVENT,
        handleRefreshUnavailable,
      );
    };
  }, [showToast]);

  return null;
}
