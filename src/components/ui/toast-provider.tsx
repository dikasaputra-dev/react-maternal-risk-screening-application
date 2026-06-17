import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  ToastContext,
  type ShowToastInput,
  type ToastType,
} from "./toast-context";

type ToastItem = {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
};

type ToastProviderProps = {
  children: ReactNode;
};

const DEFAULT_TOAST_DURATION = 5_000;
const MAX_VISIBLE_TOASTS = 5;

const toastClassNameMap: Record<ToastType, string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-950",

  error: "border-red-200 bg-red-50 text-red-950",

  warning: "border-amber-200 bg-amber-50 text-amber-950",

  info: "border-[#BFE3DF] bg-[#EFF8F7] text-[#174F49]",
};

const toastDescriptionClassNameMap: Record<ToastType, string> = {
  success: "text-emerald-800",
  error: "text-red-800",
  warning: "text-amber-800",
  info: "text-[#23736C]",
};

function createToastId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return ["toast", Date.now(), Math.random().toString(36).slice(2)].join("-");
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const timeoutIdsRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((toastId: string) => {
    const timeoutId = timeoutIdsRef.current.get(toastId);

    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);

      timeoutIdsRef.current.delete(toastId);
    }

    setToasts((currentToasts) =>
      currentToasts.filter((toast) => toast.id !== toastId),
    );
  }, []);

  const dismissAllToasts = useCallback(() => {
    timeoutIdsRef.current.forEach((timeoutId) => {
      window.clearTimeout(timeoutId);
    });

    timeoutIdsRef.current.clear();

    setToasts([]);
  }, []);

  const showToast = useCallback(
    ({
      type = "info",
      title,
      description,
      duration = DEFAULT_TOAST_DURATION,
    }: ShowToastInput) => {
      const toastId = createToastId();

      const toast: ToastItem = {
        id: toastId,
        type,
        title,
        description,
      };

      setToasts((currentToasts) =>
        [toast, ...currentToasts].slice(0, MAX_VISIBLE_TOASTS),
      );

      if (duration > 0) {
        const timeoutId = window.setTimeout(() => {
          dismissToast(toastId);
        }, duration);

        timeoutIdsRef.current.set(toastId, timeoutId);
      }

      return toastId;
    },
    [dismissToast],
  );

  useEffect(() => {
    const timeoutIds = timeoutIdsRef.current;

    return () => {
      timeoutIds.forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });

      timeoutIds.clear();
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      showToast,
      dismissToast,
      dismissAllToasts,
    }),
    [showToast, dismissToast, dismissAllToasts],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}

      <div
        aria-live="polite"
        aria-relevant="additions removals"
        className="pointer-events-none fixed right-4 top-4 z-200 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className={[
              "pointer-events-auto rounded-xl border p-4 shadow-[0_8px_24px_rgba(15,23,42,0.12)]",
              "transition duration-200",
              toastClassNameMap[toast.type],
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{toast.title}</p>

                {toast.description && (
                  <p
                    className={[
                      "mt-1 text-sm leading-5",
                      toastDescriptionClassNameMap[toast.type],
                    ].join(" ")}
                  >
                    {toast.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                aria-label="Tutup notifikasi"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-current opacity-60 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                onClick={() => dismissToast(toast.id)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
