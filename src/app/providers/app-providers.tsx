import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { NetworkStatusBanner } from "@/components/ui/network-status-banner";
import { ToastProvider } from "@/components/ui/toast-provider";
import { SecurityEventListener } from "@/features/auth/components/security-event-listener";
import { SessionActivityMonitor } from "@/features/auth/components/session-activity-monitor";
import { AuthSessionProvider } from "@/features/auth/providers/auth-session-provider";
import { getApiRetryDelay, shouldRetryApiQuery } from "@/lib/api-error";

type AppProvidersProps = {
  children: ReactNode;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryApiQuery,

      retryDelay: getApiRetryDelay,

      networkMode: "online",

      refetchOnReconnect: true,

      refetchOnWindowFocus: false,

      staleTime: 15_000,
    },

    mutations: {
      /*
       * Mutation selalu dicoba langsung
       * agar kegagalan offline dapat segera
       * ditampilkan kepada user.
       *
       * Mutation tidak di-retry otomatis
       * untuk mencegah duplikasi record
       * klinis.
       */
      networkMode: "always",

      retry: false,
    },
  },
});

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <NetworkStatusBanner />

        <AuthSessionProvider>
          <SessionActivityMonitor />

          <SecurityEventListener />

          {children}
        </AuthSessionProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
