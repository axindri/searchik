from unittest.mock import AsyncMock, patch

import pytest

from searchik.auth.seed import ensure_debug_user


@pytest.mark.asyncio
async def test_ensure_debug_user_skips_when_debug_off() -> None:
    with (
        patch("searchik.auth.seed.get_settings") as mock_settings,
        patch("searchik.auth.seed.SessionLocal") as mock_session,
    ):
        mock_settings.return_value.debug = False
        await ensure_debug_user()
        mock_session.assert_not_called()


@pytest.mark.asyncio
async def test_ensure_debug_user_upserts_when_debug_on() -> None:
    mock_repo = AsyncMock()
    mock_repo.upsert_from_telegram.return_value = (AsyncMock(id=1, telegram_id=1, username="debug_user"), True)
    mock_db = AsyncMock()
    mock_cm = AsyncMock()
    mock_cm.__aenter__.return_value = mock_db
    mock_cm.__aexit__.return_value = None

    with (
        patch("searchik.auth.seed.get_settings") as mock_settings,
        patch("searchik.auth.seed.SessionLocal", return_value=mock_cm),
        patch("searchik.auth.seed.SqlAlchemyUserRepository", return_value=mock_repo),
    ):
        mock_settings.return_value.debug = True
        await ensure_debug_user()
        mock_repo.upsert_from_telegram.assert_called_once()