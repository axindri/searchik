import { API_PATHS, DEBUG_INIT_DATA } from "@/shared/config/constants";
import type {
  AdminTopic,
  AdminTopicList,
  AdminUser,
  AdminUserList,
  Feedback,
  FeedbackCreatePayload,
  FeedbackPreset,
  HealthResponse,
  Topic,
  TopicCreatePayload,
  TopicUpdatePayload,
  UserNotificationSettingsPayload,
  UserProfile,
} from "@/shared/model/types";
import { apiRequest } from "@/shared/api/http";

export async function fetchHealth(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>(API_PATHS.health, {
    fallbackError: "Health failed",
  });
}

export async function loginWithTelegram(initData: string): Promise<UserProfile> {
  return apiRequest<UserProfile>(API_PATHS.authTelegram, {
    method: "POST",
    body: { initData },
    fallbackError: "Auth failed",
  });
}

export async function loginLocalDebug(): Promise<UserProfile> {
  return loginWithTelegram(DEBUG_INIT_DATA);
}

export async function fetchMe(initData?: string): Promise<UserProfile> {
  return apiRequest<UserProfile>(API_PATHS.me, {
    initData,
    fallbackError: "Failed to load profile",
  });
}

export async function updateNotificationSettings(
  payload: UserNotificationSettingsPayload,
  initData?: string,
): Promise<UserProfile> {
  return apiRequest<UserProfile>(API_PATHS.meNotificationSettings, {
    method: "PATCH",
    body: payload,
    initData,
    fallbackError: "Failed to save notification settings",
  });
}

export async function listTopics(initData?: string): Promise<Topic[]> {
  return apiRequest<Topic[]>(API_PATHS.topics, {
    initData,
    fallbackError: "Topics failed",
  });
}

export async function fetchTopic(topicId: number, initData?: string): Promise<Topic> {
  return apiRequest<Topic>(`${API_PATHS.topics}/${topicId}`, {
    initData,
    fallbackError: "Topic failed",
  });
}

export async function createTopic(
  payload: TopicCreatePayload,
  initData?: string,
): Promise<Topic> {
  return apiRequest<Topic>(API_PATHS.topics, {
    method: "POST",
    body: payload,
    initData,
    fallbackError: "Create topic failed",
  });
}

export async function runTopicNow(topicId: number, initData?: string): Promise<Topic> {
  return apiRequest<Topic>(`${API_PATHS.topics}/${topicId}/run-now`, {
    method: "POST",
    initData,
    fallbackError: "Run now failed",
  });
}

export async function sendTopicSnapshot(topicId: number, initData?: string): Promise<Topic> {
  return apiRequest<Topic>(`${API_PATHS.topics}/${topicId}/send-snapshot`, {
    method: "POST",
    initData,
    fallbackError: "Send snapshot failed",
  });
}

export async function updateTopic(
  topicId: number,
  payload: TopicUpdatePayload,
  initData?: string,
): Promise<Topic> {
  return apiRequest<Topic>(`${API_PATHS.topics}/${topicId}`, {
    method: "PATCH",
    body: payload,
    initData,
    fallbackError: "Update topic failed",
  });
}

export async function deleteTopic(topicId: number, initData?: string): Promise<void> {
  await apiRequest<void>(`${API_PATHS.topics}/${topicId}`, {
    method: "DELETE",
    initData,
    expectJson: false,
    fallbackError: "Delete topic failed",
  });
}

export async function listFeedbackPresets(initData?: string): Promise<FeedbackPreset[]> {
  return apiRequest<FeedbackPreset[]>(`${API_PATHS.feedback}/presets`, {
    initData,
    fallbackError: "Feedback presets failed",
  });
}

export type AdminListParams = {
  q?: string;
  offset?: number;
  limit?: number;
  user_id?: number;
};

export async function adminListUsers(
  params: AdminListParams = {},
  initData?: string,
): Promise<AdminUserList> {
  const search = new URLSearchParams();
  if (params.q?.trim()) {
    search.set("q", params.q.trim());
  }
  if (params.offset != null) {
    search.set("offset", String(params.offset));
  }
  if (params.limit != null) {
    search.set("limit", String(params.limit));
  }
  const qs = search.toString();
  return apiRequest<AdminUserList>(`${API_PATHS.adminUsers}${qs ? `?${qs}` : ""}`, {
    initData,
    fallbackError: "Admin users failed",
  });
}

export async function adminGetUser(userId: number, initData?: string): Promise<AdminUser> {
  return apiRequest<AdminUser>(`${API_PATHS.adminUsers}/${userId}`, {
    initData,
    fallbackError: "Admin user failed",
  });
}

export async function adminDeleteUser(userId: number, initData?: string): Promise<void> {
  await apiRequest<void>(`${API_PATHS.adminUsers}/${userId}`, {
    method: "DELETE",
    initData,
    expectJson: false,
    fallbackError: "Delete user failed",
  });
}

export async function adminListTopics(
  params: AdminListParams = {},
  initData?: string,
): Promise<AdminTopicList> {
  const search = new URLSearchParams();
  if (params.q?.trim()) {
    search.set("q", params.q.trim());
  }
  if (params.user_id != null) {
    search.set("user_id", String(params.user_id));
  }
  if (params.offset != null) {
    search.set("offset", String(params.offset));
  }
  if (params.limit != null) {
    search.set("limit", String(params.limit));
  }
  const qs = search.toString();
  return apiRequest<AdminTopicList>(`${API_PATHS.adminTopics}${qs ? `?${qs}` : ""}`, {
    initData,
    fallbackError: "Admin topics failed",
  });
}

export async function adminFetchTopic(topicId: number, initData?: string): Promise<AdminTopic> {
  return apiRequest<AdminTopic>(`${API_PATHS.adminTopics}/${topicId}`, {
    initData,
    fallbackError: "Admin topic failed",
  });
}

export async function adminUpdateTopic(
  topicId: number,
  payload: TopicUpdatePayload,
  initData?: string,
): Promise<AdminTopic> {
  return apiRequest<AdminTopic>(`${API_PATHS.adminTopics}/${topicId}`, {
    method: "PATCH",
    body: payload,
    initData,
    fallbackError: "Admin update topic failed",
  });
}

export async function adminDeleteTopic(topicId: number, initData?: string): Promise<void> {
  await apiRequest<void>(`${API_PATHS.adminTopics}/${topicId}`, {
    method: "DELETE",
    initData,
    expectJson: false,
    fallbackError: "Admin delete topic failed",
  });
}

export async function adminRunTopicNow(topicId: number, initData?: string): Promise<AdminTopic> {
  return apiRequest<AdminTopic>(`${API_PATHS.adminTopics}/${topicId}/run-now`, {
    method: "POST",
    initData,
    fallbackError: "Admin run now failed",
  });
}

export async function createFeedback(
  payload: FeedbackCreatePayload,
  initData?: string,
): Promise<Feedback> {
  return apiRequest<Feedback>(API_PATHS.feedback, {
    method: "POST",
    body: payload,
    initData,
    fallbackError: "Feedback failed",
  });
}