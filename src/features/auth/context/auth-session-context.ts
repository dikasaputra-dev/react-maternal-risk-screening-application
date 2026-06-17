import { createContext } from "react";

import type { AuthSessionContextValue } from "../types/auth-session.type";

export const AuthSessionContext = createContext<AuthSessionContextValue | null>(
  null,
);
