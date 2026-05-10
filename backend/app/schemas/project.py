import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

ProjectMediaSection = Literal["hero", "planning", "architecture", "implementation", "results", "gallery"]


class TechnologyOut(BaseModel):
    id: uuid.UUID
    name: str
    sort_order: int

    model_config = ConfigDict(from_attributes=True)


class TechnologyIn(BaseModel):
    name: str
    sort_order: int = 0


class ProjectMediaIn(BaseModel):
    image_url: str
    caption: str | None = None
    section: ProjectMediaSection = "gallery"
    sort_order: int = 0


class ProjectMediaOut(ProjectMediaIn):
    id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)


class ProjectBase(BaseModel):
    title: str
    category: str
    problem: str
    solution: str
    lessons: str
    hero_outcome: str | None = None
    quick_snapshot: str | None = None
    overview: str | None = None
    goals: str | None = None
    planning: str | None = None
    solution_design: str | None = None
    implementation: str | None = None
    challenges: str | None = None
    results: str | None = None
    reflection: str | None = None
    status: str | None = None
    slug: str | None = None
    duration: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    team_size: str | None = None
    my_role: str | None = None
    top_achievements: str | None = None
    cta: str | None = None
    github_url: str | None = None
    demo_url: str | None = None
    featured: bool = False
    sort_order: int = 0


class ProjectCreate(ProjectBase):
    technologies: list[TechnologyIn]
    media: list[ProjectMediaIn] = []


class ProjectUpdate(ProjectBase):
    technologies: list[TechnologyIn]
    media: list[ProjectMediaIn] = []


class ProjectOut(ProjectBase):
    id: uuid.UUID
    image_url: str | None = None
    technologies: list[TechnologyOut]
    media: list[ProjectMediaOut]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProjectListOut(BaseModel):
    id: uuid.UUID
    title: str
    category: str
    problem: str
    hero_outcome: str | None = None
    quick_snapshot: str | None = None
    overview: str | None = None
    goals: str | None = None
    planning: str | None = None
    solution_design: str | None = None
    implementation: str | None = None
    challenges: str | None = None
    results: str | None = None
    reflection: str | None = None
    status: str | None = None
    slug: str | None = None
    duration: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    team_size: str | None = None
    my_role: str | None = None
    top_achievements: str | None = None
    cta: str | None = None
    technologies: list[TechnologyOut]
    image_url: str | None = None
    media: list[ProjectMediaOut]
    featured: bool

    model_config = ConfigDict(from_attributes=True)

