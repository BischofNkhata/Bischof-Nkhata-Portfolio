import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class LabToolOut(BaseModel):
    id: uuid.UUID
    name: str
    sort_order: int

    model_config = ConfigDict(from_attributes=True)


class LabStepOut(BaseModel):
    id: uuid.UUID
    step_number: int
    description: str
    command_used: str | None = None
    explanation: str | None = None

    model_config = ConfigDict(from_attributes=True)


class LabToolIn(BaseModel):
    name: str
    sort_order: int = 0


class LabStepIn(BaseModel):
    step_number: int
    description: str
    command_used: str | None = None
    explanation: str | None = None


class LabMediaIn(BaseModel):
    image_url: str
    caption: str | None = None
    sort_order: int = 0


class LabMediaOut(LabMediaIn):
    id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)


class LabStepMediaIn(BaseModel):
    lab_step_id: uuid.UUID
    image_url: str
    caption: str | None = None
    sort_order: int = 0


class LabStepMediaOut(LabStepMediaIn):
    id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)


class LabBase(BaseModel):
    title: str
    objective: str
    commands: str | None = None
    pdf_url: str | None = None
    outcome: str
    results: str | None = None
    discussion: str | None = None
    conclusion: str | None = None
    slug: str | None = None
    sort_order: int = 0


class LabCreate(LabBase):
    tools: list[LabToolIn]
    steps: list[LabStepIn]
    media: list[LabMediaIn] = []
    step_media: list[LabStepMediaIn] = []


class LabUpdate(LabBase):
    tools: list[LabToolIn]
    steps: list[LabStepIn]
    media: list[LabMediaIn] = []
    step_media: list[LabStepMediaIn] = []


class LabOut(LabBase):
    id: uuid.UUID
    tools: list[LabToolOut]
    steps: list[LabStepOut]
    media: list[LabMediaOut]
    step_media: list[LabStepMediaOut]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LabListOut(BaseModel):
    id: uuid.UUID
    title: str
    objective: str
    pdf_url: str | None = None
    slug: str | None = None
    tools: list[LabToolOut]
    steps: list[LabStepOut]
    media: list[LabMediaOut]
    step_media: list[LabStepMediaOut]
    sort_order: int

    model_config = ConfigDict(from_attributes=True)

