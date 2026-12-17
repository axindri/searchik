import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { adminListUsers } from "@/shared/api/client";
import { copy } from "@/shared/config/copy";
import { displayNameFromParts } from "@/shared/lib/userDisplay";
import type { AdminUser } from "@/shared/model/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/shared/ui/item";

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
        <Item variant="outline" size="sm">
          <Avatar className="size-10">
            {value.photo_url ? <AvatarImage src={value.photo_url} alt="" /> : null}
            <AvatarFallback>{displayNameFromParts(value).slice(0, 2)}</AvatarFallback>
          </Avatar>
          <ItemContent className="min-w-0">
            <ItemTitle className="truncate">{displayNameFromParts(value)}</ItemTitle>
            <ItemDescription className="tabular-nums">
              Telegram ID {value.telegram_id}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label={copy.adminFilterUserClear}
              onClick={() => {
                onChange(null);
                setQuery("");
              }}
            >
              <X aria-hidden />
            </Button>
          </ItemActions>
        </Item>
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
            <ItemGroup className="rounded-xl border border-border bg-muted/30 p-1">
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
                  <Avatar className="size-9">
                    {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
                    <AvatarFallback className="text-xs">
                      {displayNameFromParts(user).slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <ItemContent>
                    <ItemTitle>{displayNameFromParts(user)}</ItemTitle>
                    <ItemDescription className="tabular-nums">
                      Telegram ID {user.telegram_id}
                    </ItemDescription>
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