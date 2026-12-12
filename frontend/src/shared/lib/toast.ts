import { toast } from "sonner";
import { copy } from "@/shared/config/copy";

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

export const appToast = {
  success: (title: string, description?: string) =>
    toast.success(title, description ? { description } : undefined),
  info: (title: string, description?: string) =>
    toast.info(title, description ? { description } : undefined),
  error: (title: string, description?: string) =>
    toast.error(title, description ? { description } : undefined),
  errorFrom: (title: string, err: unknown) =>
    toast.error(title, { description: toastFromError(err) }),
};