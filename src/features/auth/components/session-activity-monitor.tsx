import { useEffect } from "react";

import { authSecurityConfig } from "@/config/auth-security";

import { useAuthSession } from "../hooks/use-auth-session";
import {
  AUTH_LAST_ACTIVITY_STORAGE_KEY,
  expireAuthSession,
} from "../utils/auth-storage";

function readLastActivity() {
  const rawValue = localStorage.getItem(AUTH_LAST_ACTIVITY_STORAGE_KEY);

  const parsedValue = Number(rawValue);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return null;
  }

  return parsedValue;
}

function writeLastActivity(timestamp: number) {
  localStorage.setItem(AUTH_LAST_ACTIVITY_STORAGE_KEY, String(timestamp));
}

export function SessionActivityMonitor() {
  const { status, session } = useAuthSession();

  useEffect(() => {
    if (
      status !== "authenticated" ||
      !session ||
      authSecurityConfig.idleTimeoutMs === 0
    ) {
      return;
    }

    let expiryTimerId: number | null = null;

    let lastWrittenAt = readLastActivity() ?? Date.now();

    writeLastActivity(lastWrittenAt);

    const clearExpiryTimer = () => {
      if (expiryTimerId !== null) {
        window.clearTimeout(expiryTimerId);

        expiryTimerId = null;
      }
    };

    const scheduleExpiry = (lastActivityAt: number) => {
      clearExpiryTimer();

      const expiresAt = lastActivityAt + authSecurityConfig.idleTimeoutMs;

      const remainingTime = expiresAt - Date.now();

      if (remainingTime <= 0) {
        expireAuthSession("idle_timeout");

        return;
      }

      expiryTimerId = window.setTimeout(
        () => {
          const latestActivity = readLastActivity() ?? lastActivityAt;

          const latestRemaining =
            latestActivity + authSecurityConfig.idleTimeoutMs - Date.now();

          if (latestRemaining <= 0) {
            expireAuthSession("idle_timeout");

            return;
          }

          scheduleExpiry(latestActivity);
        },
        Math.min(remainingTime, authSecurityConfig.maximumTimerDelayMs),
      );
    };

    const recordActivity = () => {
      const now = Date.now();

      if (now - lastWrittenAt < authSecurityConfig.activityWriteThrottleMs) {
        return;
      }

      lastWrittenAt = now;

      writeLastActivity(now);
      scheduleExpiry(now);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const latestActivity = readLastActivity() ?? Date.now();

        scheduleExpiry(latestActivity);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== AUTH_LAST_ACTIVITY_STORAGE_KEY) {
        return;
      }

      const latestActivity = Number(event.newValue);

      if (Number.isFinite(latestActivity) && latestActivity > 0) {
        lastWrittenAt = latestActivity;

        scheduleExpiry(latestActivity);
      }
    };

    const activityEvents = [
      "pointerdown",
      "keydown",
      "touchstart",
      "focus",
    ] as const;

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, recordActivity, {
        passive: true,
      });
    });

    document.addEventListener("visibilitychange", handleVisibilityChange);

    window.addEventListener("storage", handleStorage);

    scheduleExpiry(lastWrittenAt);

    return () => {
      clearExpiryTimer();

      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, recordActivity);
      });

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      window.removeEventListener("storage", handleStorage);
    };
  }, [session, status]);

  return null;
}
