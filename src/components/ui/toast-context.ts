import { createContext } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

export type ShowToastInput = {
  type?: ToastType;
  title: string;
  description?: string;
  duration?: number;
};

export type ToastContextValue = {
  showToast: (toast: ShowToastInput) => string;

  dismissToast: (toastId: string) => void;

  dismissAllToasts: () => void;
};

export const ToastContext = createContext<ToastContextValue | null>(null);
