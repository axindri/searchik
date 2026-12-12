import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createFeedback,
  listFeedbackPresets,
  listTopics,
} from "@/shared/api/client";
import { copy } from "@/shared/config/copy";
import { DEBUG_INIT_DATA, FEEDBACK_MESSAGE_MAX_LENGTH } from "@/shared/config/constants";
import { appToast } from "@/shared/lib/toast";
import { cn } from "@/shared/lib/utils";
import type { FeedbackPreset, Topic } from "@/shared/model/types";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/shared/ui/field";
import { PageLayout } from "@/shared/ui/page-layout";
import { Spinner } from "@/shared/ui/spinner";
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";

type Props = {
  initData: string;
};

export function FeedbackPage({ initData }: Props) {
  const navigate = useNavigate();
  const authInitData = initData || DEBUG_INIT_DATA;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [presets, setPresets] = useState<FeedbackPreset[]>([]);
  const [topicId, setTopicId] = useState<string>("");
  const [freeform, setFreeform] = useState(false);
  const [presetKey, setPresetKey] = useState<string | null>(null);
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
      if (topicItems.length > 0) {
        setTopicId(String(topicItems[0].id));
      }
    } catch (err) {
      appToast.errorFrom(copy.feedbackLoadError, err);
    } finally {
      setLoading(false);
    }
  }, [authInitData]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function onSubmit() {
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
          preset_key: freeform ? undefined : presetKey ?? undefined,
          message: freeform ? message.trim() : undefined,
        },
        authInitData,
      );
      appToast.success(copy.feedbackSent);
      navigate("/topics");
    } catch (err) {
      appToast.errorFrom(copy.feedbackSendFailed, err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageLayout className="gap-4 py-6">
      <Button
        variant="ghost"
        className="w-fit px-0"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft data-icon="inline-start" />
        {copy.back}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{copy.feedbackTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : topics.length === 0 ? (
            <p className="text-sm text-muted-foreground">{copy.feedbackNoTopics}</p>
          ) : (
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="feedback-topic">{copy.feedbackTopicLabel}</FieldLabel>
                <FieldDescription>{copy.feedbackTopicHint}</FieldDescription>
                <select
                  id="feedback-topic"
                  className={cn(
                    "flex h-10 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm",
                    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 outline-none",
                    "dark:bg-input/30",
                  )}
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                >
                  {topics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.prompt.length > 80
                        ? `${topic.prompt.slice(0, 77)}…`
                        : topic.prompt}
                    </option>
                  ))}
                </select>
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
                      setPresetKey(null);
                    } else {
                      setMessage("");
                    }
                  }}
                />
              </Field>

              {freeform ? (
                <Field>
                  <FieldLabel htmlFor="feedback-message">{copy.feedbackMessageLabel}</FieldLabel>
                  <FieldDescription>
                    {message.length}/{FEEDBACK_MESSAGE_MAX_LENGTH}
                  </FieldDescription>
                  <Textarea
                    id="feedback-message"
                    rows={5}
                    maxLength={FEEDBACK_MESSAGE_MAX_LENGTH}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={copy.feedbackMessagePlaceholder}
                    className="max-h-40 resize-none"
                  />
                </Field>
              ) : (
                <Field>
                  <FieldLabel>{copy.feedbackPresetLabel}</FieldLabel>
                  <FieldDescription>{copy.feedbackPresetHint}</FieldDescription>
                  <div className="flex flex-wrap gap-2">
                    {presets.map((preset) => (
                      <Badge
                        key={preset.key}
                        variant={presetKey === preset.key ? "default" : "outline"}
                        className="cursor-pointer px-2.5 py-1.5 text-xs font-normal"
                        onClick={() => setPresetKey(preset.key)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            setPresetKey(preset.key);
                          }
                        }}
                      >
                        {preset.label}
                      </Badge>
                    ))}
                  </div>
                </Field>
              )}
            </FieldGroup>
          )}
        </CardContent>
        <CardFooter>
          <Button
            className="w-full"
            size="lg"
            disabled={loading || saving || topics.length === 0}
            onClick={() => void onSubmit()}
          >
            {saving ? <Spinner data-icon="inline-start" /> : null}
            {copy.feedbackSubmit}
          </Button>
        </CardFooter>
      </Card>
    </PageLayout>
  );
}