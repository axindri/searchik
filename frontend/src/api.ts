import { API_PATHS, DEBUG_INIT_DATA, TELEGRAM_INIT_DATA_HEADER } from "./constants";
import { apiUrl } from "./settings";
import type {
  HealthResponse,
  Topic,
  TopicCreatePayload,
  TopicNotifyPayload,
  TopicPreviewPayload,
  TopicPreviewResult,
  TopicRun,
  TopicUpdatePayload,
  UserProfile,
} from "./types";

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

function authHeaders(initData?: string): Record<string, string> {
  const headers: Record<string, string> = {};
  if (initData) {
    headers[TELEGRAM_INIT_DATA_HEADER] = initData;
  }
  return headers;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(apiUrl(API_PATHS.health));
  if (!response.ok) {
    throw new Error(await readError(response, `Health failed (${response.status})`));
  }
  return (await response.json()) as HealthResponse;
}

export async function loginWithTelegram(initData: string): Promise<UserProfile> {
  const response = await fetch(apiUrl(API_PATHS.authTelegram), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData }),
  });

  if (!response.ok) {
    throw new Error(
      await readError(response, `Auth failed (${response.status})`),
    );
  }

  return (await response.json()) as UserProfile;
}

export async function loginLocalDebug(): Promise<UserProfile> {
  return loginWithTelegram(DEBUG_INIT_DATA);
}

export async function fetchMe(initData?: string): Promise<UserProfile> {
  const response = await fetch(apiUrl(API_PATHS.me), {
    headers: authHeaders(initData),
  });
  if (!response.ok) {
    throw new Error(
      await readError(response, `Failed to load profile (${response.status})`),
    );
  }
  return (await response.json()) as UserProfile;
}

export async function listTopics(initData?: string): Promise<Topic[]> {
  const response = await fetch(apiUrl(API_PATHS.topics), {
    headers: authHeaders(initData),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Topics failed (${response.status})`));
  }
  return (await response.json()) as Topic[];
}

export async function createTopic(
  payload: TopicCreatePayload,
  initData?: string,
): Promise<Topic> {
  const response = await fetch(apiUrl(API_PATHS.topics), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(initData),
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Create topic failed (${response.status})`));
  }
  return (await response.json()) as Topic;
}

export async function previewTopic(
  payload: TopicPreviewPayload,
  initData?: string,
): Promise<TopicPreviewResult> {
  const response = await fetch(apiUrl(`${API_PATHS.topics}/preview`), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(initData),
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Preview failed (${response.status})`));
  }
  return (await response.json()) as TopicPreviewResult;
}

export async function notifyTopicText(
  payload: TopicNotifyPayload,
  initData?: string,
): Promise<void> {
  const response = await fetch(apiUrl(`${API_PATHS.topics}/notify`), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(initData),
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Notify failed (${response.status})`));
  }
}

export async function runTopicNow(topicId: number, initData?: string): Promise<Topic> {
  const response = await fetch(apiUrl(`${API_PATHS.topics}/${topicId}/run-now`), {
    method: "POST",
    headers: authHeaders(initData),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Run now failed (${response.status})`));
  }
  return (await response.json()) as Topic;
}

export async function sendTopicSnapshot(
  topicId: number,
  initData?: string,
): Promise<Topic> {
  const response = await fetch(apiUrl(`${API_PATHS.topics}/${topicId}/send-snapshot`), {
    method: "POST",
    headers: authHeaders(initData),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Send snapshot failed (${response.status})`));
  }
  return (await response.json()) as Topic;
}

export async function updateTopic(
  topicId: number,
  payload: TopicUpdatePayload,
  initData?: string,
): Promise<Topic> {
  const response = await fetch(apiUrl(`${API_PATHS.topics}/${topicId}`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(initData),
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Update topic failed (${response.status})`));
  }
  return (await response.json()) as Topic;
}

export async function deleteTopic(topicId: number, initData?: string): Promise<void> {
  const response = await fetch(apiUrl(`${API_PATHS.topics}/${topicId}`), {
    method: "DELETE",
    headers: authHeaders(initData),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Delete topic failed (${response.status})`));
  }
}

export async function listTopicRuns(
  topicId: number,
  initData?: string,
): Promise<TopicRun[]> {
  const response = await fetch(apiUrl(`${API_PATHS.topics}/${topicId}/runs`), {
    headers: authHeaders(initData),
  });
  if (!response.ok) {
    throw new Error(await readError(response, `Topic runs failed (${response.status})`));
  }
  return (await response.json()) as TopicRun[];
}
