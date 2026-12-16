from dataclasses import replace
from datetime import datetime, timezone

from searchik.analytics.report import (
    AnalyticsSnapshot,
    TopicSample,
    build_admin_digest_messages,
    format_admin_report,
    format_topics_digest,
    format_users_digest,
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
    assert period_has_changes(empty, feedback_new=1) is True


def _sample_snapshot() -> AnalyticsSnapshot:
    return AnalyticsSnapshot(
        period_start=datetime(2025, 12, 12, 10, 0, tzinfo=timezone.utc),
        period_end=datetime(2025, 12, 12, 10, 30, tzinfo=timezone.utc),
        users_total=42,
        users_new=2,
        users_new_labels=["@alice", "@bob"],
        topics_total=100,
        topics_new=3,
        topics_new_active=2,
        topics_new_samples=[
            TopicSample(author_label="@carol", prompt="новости про AI"),
            TopicSample(author_label="@dave", prompt="курс доллара"),
        ],
    )


def test_format_users_digest_hashtag() -> None:
    snap = _sample_snapshot()
    text = format_users_digest(snap, interval_minutes=30)
    assert text is not None
    assert "\\#users" in text
    assert "@alice" in text
    assert len(text) <= TELEGRAM_MESSAGE_MAX


def test_format_topics_digest_includes_author() -> None:
    snap = _sample_snapshot()
    text = format_topics_digest(snap, interval_minutes=30)
    assert text is not None
    assert "\\#topics" in text
    assert "@carol" in text
    assert "новости про AI" in text
    assert len(text) <= TELEGRAM_MESSAGE_MAX


def test_build_admin_digest_messages_split() -> None:
    snap = _sample_snapshot()
    parts = build_admin_digest_messages(snap, interval_minutes=30, feedback_rows=[])
    assert len(parts) == 2
    assert "\\#users" in parts[0]
    assert "\\#topics" in parts[1]


def test_format_admin_report_compact():
    text = format_admin_report(_sample_snapshot(), interval_minutes=30)
    assert "\\#users" in text
    assert "\\#topics" in text
    assert len(text) <= TELEGRAM_MESSAGE_MAX * 2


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
        topics_new_samples=[
            TopicSample(author_label=f"@user{i}", prompt=long_prompt) for i in range(40)
        ],
    )
    topics_text = format_topics_digest(snap, interval_minutes=30)
    assert topics_text is not None
    assert len(topics_text) <= TELEGRAM_MESSAGE_MAX
    assert "и ещё" in topics_text