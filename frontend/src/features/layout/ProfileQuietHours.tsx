import { useEffect, useState } from "react";
import { updateNotificationSettings } from "@/shared/api/client";
import { copy } from "@/shared/config/copy";
import { DEBUG_INIT_DATA } from "@/shared/config/constants";
import { appToast } from "@/shared/lib/toast";
import { Field, FieldDescription, FieldLabel } from "@/shared/ui/field";
import { Slider } from "@/shared/ui/slider";
import { Switch } from "@/shared/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";
import type { UserProfile } from "@/shared/model/types";

type Props = {
  user: UserProfile;
  initData: string;
  onUserUpdate: (user: UserProfile) => void;
};

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function ProfileQuietHours({ user, initData, onUserUpdate }: Props) {
  const authInitData = initData || DEBUG_INIT_DATA;
  const [enabled, setEnabled] = useState(user.quiet_hours_enabled ?? false);
  const [startHour, setStartHour] = useState(user.quiet_hours_start ?? 23);
  const [endHour, setEndHour] = useState(user.quiet_hours_end ?? 8);
  const [mode, setMode] = useState<"silent" | "skip">(user.quiet_hours_mode ?? "silent");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEnabled(user.quiet_hours_enabled ?? false);
    setStartHour(user.quiet_hours_start ?? 23);
    setEndHour(user.quiet_hours_end ?? 8);
    setMode(user.quiet_hours_mode ?? "silent");
  }, [user]);

  async function persist(patch: {
    quiet_hours_enabled?: boolean;
    quiet_hours_start?: number;
    quiet_hours_end?: number;
    quiet_hours_mode?: "silent" | "skip";
  }) {
    setSaving(true);
    try {
      const updated = await updateNotificationSettings(patch, authInitData);
      onUserUpdate(updated);
    } catch (err) {
      appToast.errorFrom(copy.quietHoursSaveFailed, err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Field className="gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <FieldLabel className="font-normal">{copy.quietHoursTitle}</FieldLabel>
          <FieldDescription>{copy.quietHoursHint}</FieldDescription>
        </div>
        <Switch
          checked={enabled}
          disabled={saving}
          onCheckedChange={(next) => {
            setEnabled(next);
            void persist({ quiet_hours_enabled: next });
          }}
          aria-label={copy.quietHoursTitle}
        />
      </div>

      {enabled ? (
        <>
          <Field className="gap-2">
            <FieldLabel className="text-sm font-normal">{copy.quietHoursMode}</FieldLabel>
            <ToggleGroup
              type="single"
              size="sm"
              variant="outline"
              className="w-full"
              value={mode}
              onValueChange={(value) => {
                if (value !== "silent" && value !== "skip") {
                  return;
                }
                setMode(value);
                void persist({ quiet_hours_mode: value });
              }}
            >
              <ToggleGroupItem value="silent" className="flex-1 text-sm font-normal">
                {copy.quietHoursModeSilent}
              </ToggleGroupItem>
              <ToggleGroupItem value="skip" className="flex-1 text-sm font-normal">
                {copy.quietHoursModeSkip}
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field className="gap-1.5">
            <FieldLabel className="text-sm font-normal">
              {copy.quietHoursFrom} {formatHour(startHour)}
            </FieldLabel>
            <Slider
              min={0}
              max={23}
              step={1}
              disabled={saving}
              value={[startHour]}
              onValueCommit={(values) => {
                const hour = values[0] ?? startHour;
                setStartHour(hour);
                void persist({ quiet_hours_start: hour });
              }}
              onValueChange={(values) => setStartHour(values[0] ?? startHour)}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel className="text-sm font-normal">
              {copy.quietHoursTo} {formatHour(endHour)}
            </FieldLabel>
            <Slider
              min={0}
              max={23}
              step={1}
              disabled={saving}
              value={[endHour]}
              onValueCommit={(values) => {
                const hour = values[0] ?? endHour;
                setEndHour(hour);
                void persist({ quiet_hours_end: hour });
              }}
              onValueChange={(values) => setEndHour(values[0] ?? endHour)}
            />
          </Field>
          <p className="text-xs text-muted-foreground">{copy.quietHoursTimezone}</p>
        </>
      ) : null}
    </Field>
  );
}