import { useContext } from "react";

import { AuthSessionContext } from "../context/auth-session-context";

export function useAuthSession() {
  const context = useContext(AuthSessionContext);

  if (!context) {
    throw new Error(
      "useAuthSession harus digunakan di dalam AuthSessionProvider.",
    );
  }

  return context;
}
