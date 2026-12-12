from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.auth.models import User
from searchik.telegram.messages import escape_md
from searchik.topics.models import Topic


@dataclass(frozen=True)
class AnalyticsSnapshot:
    period_start: datetime
    period_end: datetime
    users_total: int
    users_new: int
    users_new_labels: list[str]
    users_first_ten_labels: list[str]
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


def _trim_prompt(prompt: str, max_len: int = 56) -> str:
    line = " ".join(prompt.split())
    if len(line) <= max_len:
        return line
    return line[: max_len - 1].rstrip() + "…"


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
        .order_by(User.created_at.asc())
        .limit(10)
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

    first_ten_result = await db.execute(
        select(User).order_by(User.created_at.asc()).limit(10)
    )
    first_ten = list(first_ten_result.scalars().all())

    new_topics_result = await db.execute(
        select(Topic)
        .where(Topic.created_at > since, Topic.created_at <= until)
        .order_by(Topic.created_at.desc())
        .limit(8)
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
        users_first_ten_labels=[
            _user_label(u.username, u.first_name, u.telegram_id) for u in first_ten
        ],
        topics_total=topics_total,
        topics_new=topics_new,
        topics_new_active=topics_new_active,
        topics_new_samples=[_trim_prompt(t.prompt) for t in new_topics[:5]],
    )


def period_has_changes(snapshot: AnalyticsSnapshot) -> bool:
    return snapshot.users_new > 0 or snapshot.topics_new > 0


def _labels_md(labels: list[str]) -> str:
    if not labels:
        return escape_md("—")
    return ", ".join(escape_md(label) for label in labels)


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
        if snapshot.users_new_labels:
            lines.append(f"🆕 {_labels_md(snapshot.users_new_labels)}")
        else:
            lines.append(
                f"🆕 *{snapshot.users_new}* "
                f"\\({escape_md('без @username в топ-10')}\\)"
            )
        if snapshot.users_first_ten_labels:
            lines.append("")
            lines.append(
                f"📋 _{escape_md('Первые в базе')}:_ "
                f"{_labels_md(snapshot.users_first_ten_labels)}"
            )

    lines.extend(["", "📰 *Темы*", f"Всего: *{snapshot.topics_total}* · новых: *\\+{snapshot.topics_new}*"])

    if snapshot.topics_new > 0:
        lines.append(f"✅ Активных: *{snapshot.topics_new_active}*")
        if snapshot.topics_new_samples:
            lines.append("")
            lines.append(f"📝 *{escape_md('Новые темы')}:*")
            for sample in snapshot.topics_new_samples:
                lines.append(f"• {escape_md(sample)}")
            rest = snapshot.topics_new - len(snapshot.topics_new_samples)
            if rest > 0:
                lines.append(f"_…{escape_md(f'и ещё {rest}')}_")
    else:
        lines.append(f"💤 _{escape_md('За период новых тем нет')}_")

    return "\n".join(lines)