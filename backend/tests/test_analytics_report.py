from dataclasses import replace
from datetime import datetime, timezone

from searchik.analytics.report import (
    AnalyticsSnapshot,
    format_admin_report,
    period_has_changes,
)
from searchik.telegram.messages import TELEGRAM_MESSAGE_MAX


def test_period_has_changes() -> None:
    empty = AnalyticsSnapshot(
        period_start=datetime(2025, 12, 12, 10, 0, tzinfo=timezone.utc),
        period_end=datetime(2025, 12, 12, 10, 30, tzinfo=timezone.utc),
        users_total=10,
        users_new=0,
        users_new_labels=[],
        topics_total=5,
        topics_new=0,
        topics_new_active=0,
        topics_new_samples=[],
    )
    assert period_has_changes(empty) is False
    with_user = replace(empty, users_new=1, users_new_labels=["@a"])
    assert period_has_changes(with_user) is True


def test_format_admin_report_compact():
    snap = AnalyticsSnapshot(
        period_start=datetime(2025, 12, 12, 10, 0, tzinfo=timezone.utc),
        period_end=datetime(2025, 12, 12, 10, 30, tzinfo=timezone.utc),
        users_total=42,
        users_new=2,
        users_new_labels=["@alice", "@bob"],
        topics_total=100,
        topics_new=3,
        topics_new_active=2,
        topics_new_samples=["новости про AI", "курс доллара"],
    )
    text = format_admin_report(snap, interval_minutes=30)
    assert "📊 *Searchik · дайджест*" in text
    assert "👥 *Пользователи*" in text
    assert "Всего: *42*" in text
    assert "новых: *\\+2*" in text
    assert "• @alice" in text or "• \\@" in text  # escape_md on @
    assert "@alice" in text
    assert "📰 *Темы*" in text
    assert "Всего: *100*" in text
    assert "новых: *\\+3*" in text
    assert "новости про AI" in text
    assert len(text) <= TELEGRAM_MESSAGE_MAX


def test_format_admin_report_fits_many_long_topics():
    long_prompt = "очень длинная тема " * 80
    snap = AnalyticsSnapshot(
        period_start=datetime(2025, 12, 12, 10, 0, tzinfo=timezone.utc),
        period_end=datetime(2025, 12, 12, 10, 30, tzinfo=timezone.utc),
        users_total=1,
        users_new=15,
        users_new_labels=[f"@user{i}" for i in range(10)],
        topics_total=50,
        topics_new=25,
        topics_new_active=20,
        topics_new_samples=[long_prompt for _ in range(40)],
    )
    text = format_admin_report(snap, interval_minutes=30)
    assert len(text) <= TELEGRAM_MESSAGE_MAX
    assert "и ещё 5" in text  # hidden users beyond 10
    assert "и ещё" in text  # some topics omitted or truncated