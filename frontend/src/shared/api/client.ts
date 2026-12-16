import { API_PATHS, DEBUG_INIT_DATA } from "@/shared/config/constants";
import type {
  Feedback,
  FeedbackCreatePayload,
  FeedbackPreset,
  HealthResponse,
  Topic,
  TopicCreatePayload,
  TopicNotifyPayload,
  TopicPreviewPayload,
  TopicPreviewResult,
  TopicRun,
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

export async function previewTopic(
  payload: TopicPreviewPayload,
  initData?: string,
): Promise<TopicPreviewResult> {
  return apiRequest<TopicPreviewResult>(`${API_PATHS.topics}/preview`, {
    method: "POST",
    body: payload,
    initData,
    fallbackError: "Preview failed",
  });
}

export async function notifyTopicText(
  payload: TopicNotifyPayload,
  initData?: string,
): Promise<void> {
  await apiRequest<void>(`${API_PATHS.topics}/notify`, {
    method: "POST",
    body: payload,
    initData,
    expectJson: false,
    fallbackError: "Notify failed",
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

export async function listTopicRuns(
  topicId: number,
  initData?: string,
): Promise<TopicRun[]> {
  return apiRequest<TopicRun[]>(`${API_PATHS.topics}/${topicId}/runs`, {
    initData,
    fallbackError: "Topic runs failed",
  });
}