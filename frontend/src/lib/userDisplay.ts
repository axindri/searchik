import type { UserProfile } from "../types";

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

export function accountLabel(user: UserProfile): string {
  if (user.username) {
    return `@${user.username}`;
  }
  return `id ${user.telegram_id}`;
}

export function avatarAcronym(user: UserProfile): string {
  return displayName(user).slice(0, 2).toUpperCase();
}
