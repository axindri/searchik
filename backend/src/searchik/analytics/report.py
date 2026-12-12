from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.auth.models import User
from searchik.telegram.messages import TELEGRAM_MESSAGE_MAX, escape_md
from searchik.topics.models import Topic

_USER_SAMPLE_MAX = 10
_TOPIC_POOL_MAX = 40
_ELLIPSIS = "…"


@dataclass(frozen=True)
class AnalyticsSnapshot:
    period_start: datetime
    period_end: datetime
    users_total: int
    users_new: int
    users_new_labels: list[str]
    topics_total: int
    topics_new: int
    topics_new_active: int
    topics_new_samples: list[str]


def _user_label(username: str | None, first_name: str | None, telegram_id: int) -> str:
    if username:
        return f"@{username}"
    if first_name:
        return first_name.strip()
    return f"id:{telegram_id}"


def _truncate_plain(text: str, max_len: int) -> str:
    line = " ".join(text.split())
    if max_len <= 0:
        return ""
    if len(line) <= max_len:
        return line
    if max_len <= 1:
        return _ELLIPSIS
    return line[: max_len - 1].rstrip() + _ELLIPSIS


def _bullet_line(prompt: str, max_line_chars: int) -> str | None:
    prefix = "• "
    if max_line_chars <= len(prefix):
        return None
    plain = " ".join(prompt.split())
    for length in range(len(plain), 0, -1):
        chunk = _truncate_plain(plain, length)
        line = f"{prefix}{escape_md(chunk)}"
        if len(line) <= max_line_chars:
            return line
    return None


def _append_topic_samples(
    lines: list[str],
    *,
    topics_new: int,
    prompts: list[str],
) -> None:
    if topics_new <= 0:
        return

    lines.extend(["", f"📝 *{escape_md('Новые темы')}:*"])
    text = "\n".join(lines)
    shown = 0

    for prompt in prompts:
        if shown >= topics_new:
            break
        remaining = topics_new - shown - 1
        footer = f"\n_…{escape_md(f'и ещё {remaining}')}_" if remaining > 0 else ""
        max_line_chars = TELEGRAM_MESSAGE_MAX - len(text) - len(footer)
        line = _bullet_line(prompt, max_line_chars)
        if line is None:
            rest = topics_new - shown
            if rest > 0:
                lines.append(f"_…{escape_md(f'и ещё {rest}')}_")
            return
        lines.append(line)
        text = f"{text}\n{line}"
        shown += 1

    rest = topics_new - shown
    if rest > 0:
        lines.append(f"_…{escape_md(f'и ещё {rest}')}_")


async def collect_snapshot(
    db: AsyncSession,
    *,
    since: datetime,
    until: datetime,
) -> AnalyticsSnapshot:
    users_total = int(
        await db.scalar(select(func.count()).select_from(User)) or 0
    )
    topics_total = int(
        await db.scalar(select(func.count()).select_from(Topic)) or 0
    )

    new_users_result = await db.execute(
        select(User)
        .where(User.created_at > since, User.created_at <= until)
        .order_by(User.created_at.desc())
        .limit(_USER_SAMPLE_MAX)
    )
    new_users = list(new_users_result.scalars().all())
    users_new = int(
        await db.scalar(
            select(func.count())
            .select_from(User)
            .where(User.created_at > since, User.created_at <= until)
        )
        or 0
    )

    new_topics_result = await db.execute(
        select(Topic)
        .where(Topic.created_at > since, Topic.created_at <= until)
        .order_by(Topic.created_at.desc())
        .limit(_TOPIC_POOL_MAX)
    )
    new_topics = list(new_topics_result.scalars().all())
    topics_new = int(
        await db.scalar(
            select(func.count())
            .select_from(Topic)
            .where(Topic.created_at > since, Topic.created_at <= until)
        )
        or 0
    )
    topics_new_active = int(
        await db.scalar(
            select(func.count())
            .select_from(Topic)
            .where(
                Topic.created_at > since,
                Topic.created_at <= until,
                Topic.is_active.is_(True),
            )
        )
        or 0
    )

    return AnalyticsSnapshot(
        period_start=since,
        period_end=until,
        users_total=users_total,
        users_new=users_new,
        users_new_labels=[
            _user_label(u.username, u.first_name, u.telegram_id) for u in new_users
        ],
        topics_total=topics_total,
        topics_new=topics_new,
        topics_new_active=topics_new_active,
        topics_new_samples=[t.prompt for t in new_topics],
    )


def period_has_changes(snapshot: AnalyticsSnapshot) -> bool:
    return snapshot.users_new > 0 or snapshot.topics_new > 0


def format_admin_report(snapshot: AnalyticsSnapshot, *, interval_minutes: int) -> str:
    """Telegram MarkdownV2 with emojis (for send_telegram_message)."""
    start = escape_md(snapshot.period_start.strftime("%d.%m %H:%M"))
    end = escape_md(snapshot.period_end.strftime("%d.%m %H:%M"))
    interval = escape_md(str(interval_minutes))

    lines = [
        "📊 *Searchik · дайджест*",
        f"🕐 _{start} — {end}_ · _{interval} мин_",
        "",
        "👥 *Пользователи*",
        (
            f"Всего: *{snapshot.users_total}* · "
            f"новых: *\\+{snapshot.users_new}*"
        ),
    ]

    if snapshot.users_new > 0:
        lines.append("")
        lines.append(f"🆕 *{escape_md('Последние')}:*")
        if snapshot.users_new_labels:
            for label in snapshot.users_new_labels:
                lines.append(f"• {escape_md(label)}")
        else:
            lines.append(f"• _{escape_md('без @username в выборке')}_")
        hidden_users = snapshot.users_new - len(snapshot.users_new_labels)
        if hidden_users > 0:
            lines.append(f"_…{escape_md(f'и ещё {hidden_users}')}_")

    lines.extend(
        [
            "",
            "📰 *Темы*",
            f"Всего: *{snapshot.topics_total}* · новых: *\\+{snapshot.topics_new}*",
        ]
    )

    if snapshot.topics_new > 0:
        lines.append(f"✅ Активных: *{snapshot.topics_new_active}*")
        _append_topic_samples(
            lines,
            topics_new=snapshot.topics_new,
            prompts=snapshot.topics_new_samples,
        )
    else:
        lines.append(f"💤 _{escape_md('За период новых тем нет')}_")

    text = "\n".join(lines)
    if len(text) > TELEGRAM_MESSAGE_MAX:
        return text[:TELEGRAM_MESSAGE_MAX]
    return text