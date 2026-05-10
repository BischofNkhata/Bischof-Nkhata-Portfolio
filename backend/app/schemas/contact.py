import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class ContactMessageCreate(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str


class ContactMessageOut(BaseModel):
    id: uuid.UUID
    name: str
    email: str
    subject: str
    message: str
    is_read: bool
    received_at: datetime

    model_config = ConfigDict(from_attributes=True)

