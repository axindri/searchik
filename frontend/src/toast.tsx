import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { Snackbar } from "@telegram-apps/telegram-ui";

export type ToastKind = "error" | "success" | "info";

type ToastPayload = {
  title: string;
  description?: string;
  kind?: ToastKind;
};

type ToastApi = {
  show: (payload: ToastPayload) => void;
  error: (title: string, description?: string) => void;
  success: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

function friendlyMessage(text: string): string {
  const message = text.trim();
  if (!message || message.startsWith("{") || message.includes("hash is missing")) {
    return "Не удалось выполнить действие. Попробуйте ещё раз.";
  }
  return message;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastPayload | null>(null);

  const show = useCallback((payload: ToastPayload) => {
    setToast({
      title: friendlyMessage(payload.title),
      description: payload.description
        ? friendlyMessage(payload.description)
        : undefined,
      kind: payload.kind ?? "info",
    });
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      error: (title, description) => show({ title, description, kind: "error" }),
      success: (title, description) =>
        show({ title, description, kind: "success" }),
      info: (title, description) => show({ title, description, kind: "info" }),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <Snackbar
          className={`app-toast app-toast-${toast.kind ?? "info"}`}
          duration={3500}
          onClose={() => setToast(null)}
          description={toast.description}
        >
          {toast.title}
        </Snackbar>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

export function toastFromError(err: unknown): string {
  if (err instanceof Error) {
    return friendlyMessage(err.message);
  }
  return "Что-то пошло не так";
}
