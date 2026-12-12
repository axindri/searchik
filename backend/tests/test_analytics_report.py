from datetime import datetime, timezone

from searchik.analytics.report import AnalyticsSnapshot, format_admin_report


def test_format_admin_report_compact():
    snap = AnalyticsSnapshot(
        period_start=datetime(2025, 12, 12, 10, 0, tzinfo=timezone.utc),
        period_end=datetime(2025, 12, 12, 10, 30, tzinfo=timezone.utc),
        users_total=42,
        users_new=2,
        users_new_labels=["@alice", "@bob"],
        users_first_ten_labels=["@early1", "@early2"],
        topics_total=100,
        topics_new=3,
        topics_new_active=2,
        topics_new_samples=["новости про AI", "курс доллара"],
    )
    text = format_admin_report(snap, interval_minutes=30)
    assert "всего 42 (+2)" in text
    assert "@alice" in text
    assert "всего 100 (+3)" in text
    assert "новости про AI" in text