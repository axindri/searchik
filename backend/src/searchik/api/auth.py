from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.api.deps import get_current_user
from searchik.db import get_db
from searchik.models import User
from searchik.schemas import TelegramAuthRequest, UserOut
from searchik.services.users import upsert_user_from_init_data

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/auth/telegram", response_model=UserOut)
async def auth_telegram(
    body: TelegramAuthRequest,
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    user, is_new = await upsert_user_from_init_data(body.init_data, db)
    payload = UserOut.model_validate(user)
    return payload.model_copy(update={"is_new": is_new})


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user)) -> UserOut:
    return UserOut.model_validate(user)
