import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { Snackbar } from "@telegram-apps/telegram-ui";
import { copy } from "../copy";

export type ToastKind = "error" | "success" | "info";

type ToastPayload = {
  title: string;
  description?: string;
  kind?: ToastKind;
};

type ToastApi = {
  show: (payload: ToastPayload) => void;
  error: (title: string, description?: string) => void;
  errorFrom: (title: string, err: unknown) => void;
  success: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

function friendlyMessage(text: string): string {
  const message = text.trim();
  if (!message || message.startsWith("{") || message.includes("hash is missing")) {
    return copy.genericActionFailed;
  }
  return message;
}

export function toastFromError(err: unknown): string {
  if (err instanceof Error && err.message.trim()) {
    return friendlyMessage(err.message);
  }
  if (typeof err === "string" && err.trim()) {
    return friendlyMessage(err);
  }
  return copy.somethingWentWrong;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastPayload | null>(null);

  const show = useCallback((payload: ToastPayload) => {
    const title = payload.title.trim();
    const description = payload.description?.trim();
    setToast({
      title,
      description:
        description && description !== title
          ? friendlyMessage(description)
          : undefined,
      kind: payload.kind ?? "info",
    });
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      error: (title, description) => show({ title, description, kind: "error" }),
      errorFrom: (title, err) =>
        show({ title, description: toastFromError(err), kind: "error" }),
      success: (title, description) =>
        show({ title, description, kind: "success" }),
      info: (title, description) => show({ title, description, kind: "info" }),
    }),
    [show],
  );

  const duration = toast?.description ? 5200 : 3500;

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <Snackbar
          className={`app-toast app-toast-${toast.kind ?? "info"}`}
          duration={duration}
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
