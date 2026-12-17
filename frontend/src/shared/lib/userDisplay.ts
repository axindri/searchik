import type { UserProfile } from "@/shared/model/types";

export function displayName(user: UserProfile): string {
  const parts = [user.first_name, user.last_name].filter(Boolean);
  if (parts.length) {
    return parts.join(" ");
  }
  if (user.username) {
    return `@${user.username}`;
  }
  return `id ${user.telegram_id}`;
}

/** Subtitle under display name in profile; null when it would repeat the title. */
export function profileSubtitle(user: UserProfile): string | null {
  const hasName = Boolean(user.first_name?.trim() || user.last_name?.trim());
  if (hasName && user.username) {
    return `@${user.username}`;
  }
  return null;
}

export function avatarAcronym(user: UserProfile): string {
  return displayName(user).slice(0, 2).toUpperCase();
}

type NamedUser = Pick<
  UserProfile,
  "telegram_id" | "username" | "first_name" | "last_name"
>;

export function displayNameFromParts(user: NamedUser): string {
  const parts = [user.first_name, user.last_name].filter(Boolean);
  if (parts.length) {
    return parts.join(" ");
  }
  if (user.username) {
    return `@${user.username}`;
  }
  return `id ${user.telegram_id}`;
}
