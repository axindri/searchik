import { TOPIC_PROMPT_PREVIEW_MAX_CHARS } from "@/shared/config/constants";

export function topicPromptPreview(
  prompt: string,
  maxChars = TOPIC_PROMPT_PREVIEW_MAX_CHARS,
): { preview: string; isLong: boolean } {
  const text = prompt.trim();
  if (text.length <= maxChars) {
    return { preview: text, isLong: false };
  }
  const slice = text.slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(" ");
  const preview = (lastSpace > Math.floor(maxChars * 0.4) ? slice.slice(0, lastSpace) : slice).trim();
  return { preview, isLong: true };
}

/** Truncated single-line label with trailing ellipsis when over max length. */
export function topicPromptEllipsis(
  prompt: string,
  maxChars = TOPIC_PROMPT_PREVIEW_MAX_CHARS,
): string {
  const { preview, isLong } = topicPromptPreview(prompt, maxChars);
  return isLong ? `${preview}…` : preview;
}