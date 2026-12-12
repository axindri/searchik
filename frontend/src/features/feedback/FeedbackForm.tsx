import { type FormEvent, useCallback, useEffect, useState } from "react";
import {
  createFeedback,
  listFeedbackPresets,
  listTopics,
} from "@/shared/api/client";
import { copy } from "@/shared/config/copy";
import { DEBUG_INIT_DATA, FEEDBACK_MESSAGE_MAX_LENGTH } from "@/shared/config/constants";
import { appToast } from "@/shared/lib/toast";
import type { FeedbackPreset, Topic } from "@/shared/model/types";
import { Button } from "@/shared/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/shared/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { Spinner } from "@/shared/ui/spinner";
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

type Props = {
  initData: string;
  initialTopicId?: number;
  active?: boolean;
  onSubmitted?: () => void;
  idPrefix?: string;
  /** When true, renders the page title above fields (sheet layout). */
  showTitle?: boolean;
};

function truncateTopicPrompt(prompt: string, maxLen = 80): string {
  if (prompt.length <= maxLen) {
    return prompt;
  }
  return `${prompt.slice(0, maxLen - 1)}…`;
}

export function FeedbackForm({
  initData,
  initialTopicId,
  active = true,
  onSubmitted,
  idPrefix = "feedback",
  showTitle = false,
}: Props) {
  const authInitData = initData || DEBUG_INIT_DATA;
  const topicFieldId = `${idPrefix}-topic`;
  const messageFieldId = `${idPrefix}-message`;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [presets, setPresets] = useState<FeedbackPreset[]>([]);
  const [topicId, setTopicId] = useState("");
  const [freeform, setFreeform] = useState(false);
  const [presetKey, setPresetKey] = useState("");
  const [message, setMessage] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [topicItems, presetItems] = await Promise.all([
        listTopics(authInitData),
        listFeedbackPresets(authInitData),
      ]);
      setTopics(topicItems);
      setPresets(presetItems);
    } catch (err) {
      appToast.errorFrom(copy.feedbackLoadError, err);
    } finally {
      setLoading(false);
    }
  }, [authInitData]);

  useEffect(() => {
    if (active) {
      void reload();
    }
  }, [active, reload]);

  useEffect(() => {
    if (!active || loading || topics.length === 0) {
      return;
    }
    if (initialTopicId != null && topics.some((t) => t.id === initialTopicId)) {
      setTopicId(String(initialTopicId));
      return;
    }
    if (!topicId) {
      setTopicId(String(topics[0].id));
    }
  }, [active, loading, topics, initialTopicId, topicId]);

  useEffect(() => {
    if (!active) {
      return;
    }
    setFreeform(false);
    setPresetKey("");
    setMessage("");
  }, [active, initialTopicId]);

  async function submitFeedback() {
    const parsedTopicId = Number(topicId);
    if (!parsedTopicId) {
      appToast.error(copy.feedbackPickTopic);
      return;
    }
    if (freeform) {
      const trimmed = message.trim();
      if (!trimmed) {
        appToast.error(copy.feedbackMessageRequired);
        return;
      }
      if (trimmed.length > FEEDBACK_MESSAGE_MAX_LENGTH) {
        appToast.error(copy.feedbackMessageTooLong);
        return;
      }
    } else if (!presetKey) {
      appToast.error(copy.feedbackPickPreset);
      return;
    }

    setSaving(true);
    try {
      await createFeedback(
        {
          topic_id: parsedTopicId,
          is_freeform: freeform,
          preset_key: freeform ? undefined : presetKey,
          message: freeform ? message.trim() : undefined,
        },
        authInitData,
      );
      appToast.success(copy.feedbackSent);
      onSubmitted?.();
    } catch (err) {
      appToast.errorFrom(copy.feedbackSendFailed, err);
    } finally {
      setSaving(false);
    }
  }

  function onFormSubmit(event: FormEvent) {
    event.preventDefault();
    void submitFeedback();
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  if (topics.length === 0) {
    return <p className="text-sm text-muted-foreground">{copy.feedbackNoTopics}</p>;
  }

  return (
    <form onSubmit={onFormSubmit}>
      <FieldGroup>
        {showTitle ? (
          <h2 className="text-base font-medium leading-snug">{copy.feedbackTitle}</h2>
        ) : null}
        <Field>
          <FieldLabel htmlFor={topicFieldId}>{copy.feedbackTopicLabel}</FieldLabel>
          <FieldDescription>{copy.feedbackTopicHint}</FieldDescription>
          <Select value={topicId} onValueChange={setTopicId}>
            <SelectTrigger id={topicFieldId} className="w-full">
              <SelectValue placeholder={copy.feedbackPickTopic} />
            </SelectTrigger>
            <SelectContent>
              {topics.map((topic) => (
                <SelectItem key={topic.id} value={String(topic.id)}>
                  {truncateTopicPrompt(topic.prompt)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field orientation="horizontal">
          <div className="flex flex-1 flex-col gap-1">
            <FieldLabel className="font-normal">{copy.feedbackFreeform}</FieldLabel>
            <FieldDescription>{copy.feedbackFreeformHint}</FieldDescription>
          </div>
          <Switch
            checked={freeform}
            onCheckedChange={(checked) => {
              setFreeform(checked);
              if (checked) {
                setPresetKey("");
              } else {
                setMessage("");
              }
            }}
          />
        </Field>

        {freeform ? (
          <Field>
            <FieldLabel htmlFor={messageFieldId}>{copy.feedbackMessageLabel}</FieldLabel>
            <FieldDescription>
              {message.length}/{FEEDBACK_MESSAGE_MAX_LENGTH}
            </FieldDescription>
            <Textarea
              id={messageFieldId}
              rows={5}
              maxLength={FEEDBACK_MESSAGE_MAX_LENGTH}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.feedbackMessagePlaceholder}
              className="max-h-40 resize-none"
            />
          </Field>
        ) : (
          <FieldSet>
            <FieldLabel>{copy.feedbackPresetLabel}</FieldLabel>
            <FieldDescription>{copy.feedbackPresetHint}</FieldDescription>
            <ToggleGroup
              type="single"
              variant="outline"
              spacing={2}
              className="flex w-full flex-col items-stretch"
              value={presetKey}
              onValueChange={setPresetKey}
            >
              {presets.map((preset) => (
                <ToggleGroupItem
                  key={preset.key}
                  value={preset.key}
                  className="h-auto min-h-10 w-full justify-start px-3 py-2.5 text-left text-sm font-normal whitespace-normal"
                  aria-label={preset.label}
                >
                  {preset.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </FieldSet>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={saving}>
          {saving ? <Spinner data-icon="inline-start" /> : null}
          {copy.feedbackSubmit}
        </Button>
      </FieldGroup>
    </form>
  );
}