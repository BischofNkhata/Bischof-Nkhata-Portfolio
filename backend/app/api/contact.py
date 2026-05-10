from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_admin, get_db
from app.api.helpers import scalar_one_or_404
from app.models import ContactMessage
from app.schemas import ContactMessageCreate, ContactMessageOut

router = APIRouter(prefix="/api/contact", tags=["Contact"])


async def _get_message(session: AsyncSession, message_id: UUID) -> ContactMessage:
    return await scalar_one_or_404(session, select(ContactMessage).where(ContactMessage.id == message_id), "Contact message not found")


@router.post("", response_model=ContactMessageOut)
async def submit_contact(body: ContactMessageCreate, db: AsyncSession = Depends(get_db)) -> ContactMessageOut:
    message = ContactMessage(
        name=body.name,
        email=body.email,
        subject=body.subject,
        message=body.message,
    )
    db.add(message)
    await db.commit()
    return ContactMessageOut.model_validate(await _get_message(db, message.id))


@router.get("", response_model=list[ContactMessageOut])
async def list_messages(
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> list[ContactMessageOut]:
    result = await db.execute(select(ContactMessage).order_by(ContactMessage.received_at.desc()))
    return [ContactMessageOut.model_validate(item) for item in result.scalars().all()]


@router.get("/{message_id}", response_model=ContactMessageOut)
async def get_message(
    message_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> ContactMessageOut:
    return ContactMessageOut.model_validate(await _get_message(db, message_id))


@router.patch("/{message_id}/read", response_model=ContactMessageOut)
async def mark_as_read(
    message_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> ContactMessageOut:
    message = await _get_message(db, message_id)
    message.is_read = True
    await db.commit()
    return ContactMessageOut.model_validate(await _get_message(db, message_id))


@router.delete("/{message_id}")
async def delete_message(
    message_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> dict[str, str]:
    message = await _get_message(db, message_id)
    await db.delete(message)
    await db.commit()
    return {"message": "Contact message deleted"}

