import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { ReactNode } from "react";

import { ToastProvider } from "@/components/ui/toast-provider";
import { SecurityEventListener } from "@/features/auth/components/security-event-listener";
import { SessionActivityMonitor } from "@/features/auth/components/session-activity-monitor";
import { AuthSessionProvider } from "@/features/auth/providers/auth-session-provider";

type AppProvidersProps = {
  children: ReactNode;
};

function shouldRetryQuery(failureCount: number, error: unknown) {
  if (isAxiosError(error)) {
    const status = error.response?.status;

    if (
      status === 400 ||
      status === 401 ||
      status === 403 ||
      status === 404 ||
      status === 422
    ) {
      return false;
    }
  }

  return failureCount < 2;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,

      refetchOnWindowFocus: false,

      staleTime: 15_000,
    },

    mutations: {
      retry: false,
    },
  },
});

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthSessionProvider>
          <SessionActivityMonitor />

          <SecurityEventListener />

          {children}
        </AuthSessionProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
