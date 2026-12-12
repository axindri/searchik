from __future__ import annotations

from searchik.auth.models import User
from searchik.feedback.constants import FEEDBACK_PRESETS
from searchik.feedback.models import Feedback
from searchik.telegram.messages import escape_md, truncate_title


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


def format_feedback_admin_message(row: Feedback) -> str:
    user: User | None = getattr(row, "user", None)
    title = escape_md(truncate_title(row.topic_prompt, max_len=120))
    lines = [
        f"💬 *Обратная связь* \\#{row.id}",
        "",
        f"👤 {_user_label(user, row.user_id)}",
        f"📌 _{title}_",
    ]
    if row.topic_id is not None:
        lines.append(f"🆔 topic\\_id: {row.topic_id}")
    lines.append("")
    if row.is_freeform:
        body = (row.message or "").strip()
        lines.append(f"✍️ *{escape_md('Свободное обращение')}:*")
        lines.append(escape_md(body) if body else escape_md("—"))
    else:
        label = FEEDBACK_PRESETS.get(row.preset_key or "", row.preset_key or "—")
        lines.append(f"🏷️ *{escape_md('Причина')}:* {escape_md(label)}")
    return "\n".join(lines)