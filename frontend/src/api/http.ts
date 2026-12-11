import { TELEGRAM_INIT_DATA_HEADER } from "../constants";
import { apiUrl } from "../lib/settings";

async function readError(response: Response, fallback: string): Promise<string> {
  const detail = await response.text();
  if (!detail) {
    return fallback;
  }
  try {
    const parsed = JSON.parse(detail) as { detail?: unknown };
    if (typeof parsed.detail === "string") {
      return parsed.detail;
    }
  } catch {
    // keep raw text below
  }
  return detail;
}

export function authHeaders(initData?: string): Record<string, string> {
  const headers: Record<string, string> = {};
  if (initData) {
    headers[TELEGRAM_INIT_DATA_HEADER] = initData;
  }
  return headers;
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  initData?: string;
  /** When false, response body is discarded (DELETE / void endpoints). */
  expectJson?: boolean;
  fallbackError: string;
};

export async function apiRequest<T>(
  path: string,
  {
    method = "GET",
    body,
    initData,
    expectJson = true,
    fallbackError,
  }: RequestOptions,
): Promise<T> {
  const headers: Record<string, string> = {
    ...authHeaders(initData),
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(apiUrl(path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(
      await readError(response, `${fallbackError} (${response.status})`),
    );
  }

  if (!expectJson || response.status === 204) {
    if (response.status !== 204) {
      await response.text();
    }
    return undefined as T;
  }

  return (await response.json()) as T;
}
