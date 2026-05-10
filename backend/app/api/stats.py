from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from .deps import get_current_admin, get_db
from ..models import ContactMessage, Lab, Project
from ..schemas import StatsOut

router = APIRouter(prefix="/api/stats", tags=["Stats"])


@router.get("", response_model=StatsOut)
async def get_stats(
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> StatsOut:
    projects = await db.scalar(select(func.count()).select_from(Project)) or 0
    labs = await db.scalar(select(func.count()).select_from(Lab)) or 0
    unread_messages = await db.scalar(select(func.count()).select_from(ContactMessage).where(ContactMessage.is_read.is_(False))) or 0
    return StatsOut(
        projects=int(projects),
        labs=int(labs),
        unread_messages=int(unread_messages),
    )
