import asyncio
import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_admin, get_db
from app.api.helpers import scalar_one_or_404
from app.core.email import send_contact_email
from app.models import ContactMessage
from app.schemas import ContactMessageCreate, ContactMessageOut

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/contact", tags=["Contact"])


async def _get_message(session: AsyncSession, message_id: UUID) -> ContactMessage:
    return await scalar_one_or_404(
        session,
        select(ContactMessage).where(ContactMessage.id == message_id),
        "Contact message not found",
    )


@router.post("", response_model=ContactMessageOut)
async def submit_contact(
    body: ContactMessageCreate,
    db: AsyncSession = Depends(get_db),
) -> ContactMessageOut:
    # 1. Save to DB first (always, regardless of email outcome)
    msg = ContactMessage(
        name=body.name,
        email=body.email,
        subject=body.subject,
        message=body.message,
    )
    db.add(msg)
    await db.commit()

    # 2. Send email synchronously in a thread so SMTP errors are surfaced to the caller
    try:
        await asyncio.to_thread(
            send_contact_email,
            name=body.name,
            email=body.email,
            subject=body.subject,
            message=body.message,
        )
    except Exception as exc:
        logger.error("Contact email failed: %s", exc)
        # The message is already saved — tell the user the notification failed
        # so they know we received it but email delivery had a problem.
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=(
                "Your message was saved but we couldn't send the email notification. "
                "Please try reaching out directly at gandagilibati@gmail.com."
            ),
        ) from exc

    return ContactMessageOut.model_validate(await _get_message(db, msg.id))


@router.get("", response_model=list[ContactMessageOut])
async def list_messages(
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> list[ContactMessageOut]:
    result = await db.execute(
        select(ContactMessage).order_by(ContactMessage.received_at.desc())
    )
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
