from __future__ import annotations

from searchik.auth.models import User
from searchik.feedback.constants import FEEDBACK_PRESETS
from searchik.feedback.models import Feedback
from searchik.telegram.messages import TELEGRAM_MESSAGE_MAX, escape_md, truncate_title


def _user_label(user: User | None, user_id: int) -> str:
    if user is None:
        return escape_md(f"id:user_id={user_id}")
    parts: list[str] = []
    if user.username:
        parts.append(escape_md(f"@{user.username}"))
    elif user.first_name:
        parts.append(escape_md(user.first_name.strip()))
    parts.append(escape_md(f"tg:{user.telegram_id}"))
    parts.append(escape_md(f"uid:{user_id}"))
    return " · ".join(parts)


def _feedback_entry_lines(row: Feedback) -> list[str]:
    user: User | None = getattr(row, "user", None)
    title = escape_md(truncate_title(row.topic_prompt, max_len=80))
    lines = [
        f"\\#{row.id} · 👤 {_user_label(user, row.user_id)}",
        f"📌 _{title}_",
    ]
    if row.is_freeform:
        body = (row.message or "").strip()
        if body and len(body) > 120:
            body = body[:117].rstrip() + "…"
        preview = escape_md(body) if body else escape_md("—")
        lines.append(f"✍️ {preview}")
    else:
        label = FEEDBACK_PRESETS.get(row.preset_key or "", row.preset_key or "—")
        lines.append(f"🏷️ {escape_md(label)}")
    return lines


def format_feedback_digest(rows: list[Feedback]) -> str | None:
    if not rows:
        return None

    from searchik.analytics.tags import TAG_FEEDBACK

    lines = [
        TAG_FEEDBACK,
        f"💬 *{escape_md('Обращения')}* · *{len(rows)}*",
        "",
    ]
    text = "\n".join(lines)
    shown = 0
    for row in rows:
        block = "\n".join(_feedback_entry_lines(row))
        footer = ""
        remaining = len(rows) - shown - 1
        if remaining > 0:
            footer = f"\n_…{escape_md(f'и ещё {remaining}')}_"
        if len(f"{text}\n\n{block}{footer}") > TELEGRAM_MESSAGE_MAX:
            if shown == 0:
                lines.append(f"_…{escape_md('не помещается в одно сообщение')}_")
            else:
                rest = len(rows) - shown
                lines.append(f"_…{escape_md(f'и ещё {rest}')}_")
            break
        lines.append("")
        lines.extend(_feedback_entry_lines(row))
        text = "\n".join(lines)
        shown += 1

    out = "\n".join(lines)
    if len(out) > TELEGRAM_MESSAGE_MAX:
        return out[:TELEGRAM_MESSAGE_MAX]
    return out


def format_feedback_admin_message(row: Feedback) -> str:
    header = [f"💬 *Обратная связь* \\#{row.id}", ""]
    body = _feedback_entry_lines(row)
    if row.topic_id is not None:
        body.insert(1, f"🆔 topic\\_id: {row.topic_id}")
    return "\n".join(header + body)