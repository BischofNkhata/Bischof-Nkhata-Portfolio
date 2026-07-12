import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base


class Lab(Base):
    __tablename__ = "labs"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    objective: Mapped[str] = mapped_column(Text, nullable=False)
    commands: Mapped[str | None] = mapped_column(Text, nullable=True)
    pdf_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    outcome: Mapped[str] = mapped_column(Text, nullable=False)
    results: Mapped[str | None] = mapped_column(Text, nullable=True)
    discussion: Mapped[str | None] = mapped_column(Text, nullable=True)
    conclusion: Mapped[str | None] = mapped_column(Text, nullable=True)
    slug: Mapped[str | None] = mapped_column(String(200), unique=True, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    tools: Mapped[list["LabTool"]] = relationship(
        back_populates="lab",
        cascade="all, delete-orphan",
        order_by="LabTool.sort_order",
    )
    steps: Mapped[list["LabStep"]] = relationship(
        back_populates="lab",
        cascade="all, delete-orphan",
        order_by="LabStep.step_number",
    )
    media: Mapped[list["LabMedia"]] = relationship(
        back_populates="lab",
        cascade="all, delete-orphan",
        order_by="LabMedia.sort_order",
    )

    @property
    def step_media(self) -> list["LabStepMedia"]:
        flattened: list[LabStepMedia] = []
        for step in self.steps:
            flattened.extend(step.media)
        return flattened


class LabTool(Base):
    __tablename__ = "lab_tools"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    lab_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("labs.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    lab: Mapped["Lab"] = relationship(back_populates="tools")


class LabStep(Base):
    __tablename__ = "lab_steps"
    __table_args__ = (UniqueConstraint("lab_id", "step_number"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    lab_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("labs.id", ondelete="CASCADE"), nullable=False)
    step_number: Mapped[int] = mapped_column(Integer, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    command_used: Mapped[str | None] = mapped_column(Text, nullable=True)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)

    lab: Mapped["Lab"] = relationship(back_populates="steps")
    media: Mapped[list["LabStepMedia"]] = relationship(
        back_populates="lab_step",
        cascade="all, delete-orphan",
        order_by="LabStepMedia.sort_order",
    )


class LabMedia(Base):
    __tablename__ = "lab_media"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    lab_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("labs.id", ondelete="CASCADE"), nullable=False)
    image_url: Mapped[str] = mapped_column(Text, nullable=False)
    caption: Mapped[str | None] = mapped_column(Text, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    lab: Mapped["Lab"] = relationship(back_populates="media")


class LabStepMedia(Base):
    __tablename__ = "lab_step_media"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    lab_step_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("lab_steps.id", ondelete="CASCADE"), nullable=False)
    image_url: Mapped[str] = mapped_column(Text, nullable=False)
    caption: Mapped[str | None] = mapped_column(Text, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    lab_step: Mapped["LabStep"] = relationship(back_populates="media")
