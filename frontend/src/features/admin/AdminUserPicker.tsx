import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { adminListUsers } from "@/shared/api/client";
import { copy } from "@/shared/config/copy";
import { displayNameFromParts } from "@/shared/lib/userDisplay";
import type { AdminUser } from "@/shared/model/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/shared/ui/item";
import { iconMonoClass } from "@/shared/ui/app-icon";

type Props = {
  initData: string;
  value: AdminUser | null;
  onChange: (user: AdminUser | null) => void;
};

export function AdminUserPicker({ initData, value, onChange }: Props) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [suggestions, setSuggestions] = useState<AdminUser[]>([]);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (value) {
      setSuggestions([]);
      return;
    }
    if (!debounced) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const data = await adminListUsers({ q: debounced, limit: 8 }, initData);
        if (!cancelled) {
          setSuggestions(data.items);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debounced, initData, value]);

  const showSuggestions =
    focused && !value && debounced.length > 0 && suggestions.length > 0;

  return (
    <Field>
      <FieldLabel>{copy.adminFilterUser}</FieldLabel>
      {value ? (
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1.5 py-1.5 pe-1 ps-2 text-sm font-normal">
            <Avatar className="size-6">
              {value.photo_url ? <AvatarImage src={value.photo_url} alt="" /> : null}
              <AvatarFallback className="text-[10px]">
                {displayNameFromParts(value).slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <span className="max-w-[12rem] truncate">{displayNameFromParts(value)}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              aria-label={copy.adminFilterUserClear}
              onClick={() => {
                onChange(null);
                setQuery("");
              }}
            >
              <X className={iconMonoClass} />
            </Button>
          </Badge>
        </div>
      ) : (
        <>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              window.setTimeout(() => setFocused(false), 150);
            }}
            placeholder={copy.adminFilterUserPlaceholder}
            aria-label={copy.adminFilterUserPlaceholder}
            autoComplete="off"
          />
          <FieldDescription>{copy.adminPickUserHint}</FieldDescription>
          {showSuggestions ? (
            <ItemGroup className="rounded-lg border border-border bg-card p-1">
              {suggestions.map((user) => (
                <Item
                  key={user.id}
                  size="xs"
                  variant="muted"
                  className="cursor-pointer"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(user);
                    setQuery("");
                    setSuggestions([]);
                    setFocused(false);
                  }}
                >
                  <Avatar className="size-8">
                    {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
                    <AvatarFallback className="text-xs">
                      {displayNameFromParts(user).slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <ItemContent>
                    <ItemTitle className="text-sm">{displayNameFromParts(user)}</ItemTitle>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      tg {user.telegram_id}
                    </span>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          ) : null}
        </>
      )}
    </Field>
  );
}