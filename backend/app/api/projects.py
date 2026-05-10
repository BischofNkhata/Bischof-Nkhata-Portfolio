from uuid import UUID

from fastapi import APIRouter, Body, Depends, File, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_admin, get_db
from app.api.helpers import scalar_one_or_404
from app.core.storage import delete_project_image as storage_delete_project_image
from app.core.storage import delete_media_files, extract_storage_path_from_url, upload_project_image as storage_upload_project_image
from app.models import Project, ProjectMedia, ProjectTechnology
from app.schemas import ProjectCreate, ProjectListOut, ProjectMediaIn, ProjectOut, ProjectUpdate

router = APIRouter(prefix="/api/projects", tags=["Projects"])


class ProjectMediaReplaceRequest(BaseModel):
    media: list[ProjectMediaIn] = []


def _project_stmt():
    return select(Project).options(
        selectinload(Project.technologies),
        selectinload(Project.media),
    )


async def _get_project(session: AsyncSession, project_id: UUID) -> Project:
    return await scalar_one_or_404(session, _project_stmt().where(Project.id == project_id), "Project not found")


def _build_project_media(items: list[ProjectMediaIn]) -> list[ProjectMedia]:
    return [
        ProjectMedia(
            image_url=item.image_url,
            caption=item.caption,
            section=item.section,
            sort_order=item.sort_order,
        )
        for item in items
    ]


def _primary_image_url(media_items: list[ProjectMedia]) -> str | None:
    hero_item = next((item for item in media_items if item.section == "hero"), None)
    if hero_item is not None:
        return hero_item.image_url
    return media_items[0].image_url if media_items else None


def _apply_case_study_fields(project: Project, body: ProjectCreate | ProjectUpdate) -> None:
    project.hero_outcome = body.hero_outcome
    project.quick_snapshot = body.quick_snapshot
    project.overview = body.overview
    project.goals = body.goals
    project.planning = body.planning
    project.solution_design = body.solution_design
    project.implementation = body.implementation
    project.challenges = body.challenges
    project.results = body.results
    project.reflection = body.reflection
    project.status = body.status
    project.duration = body.duration
    project.start_date = body.start_date
    project.end_date = body.end_date
    project.team_size = body.team_size
    project.my_role = body.my_role
    project.top_achievements = body.top_achievements
    project.cta = body.cta
    project.slug = body.slug
    project.github_url = body.github_url
    project.demo_url = body.demo_url
    project.featured = body.featured
    project.sort_order = body.sort_order


async def _serialize_project(session: AsyncSession, project_id: UUID) -> ProjectOut:
    project = await _get_project(session, project_id)
    return ProjectOut.model_validate(project)


@router.get("", response_model=list[ProjectListOut])
async def list_projects(
    category: str | None = None,
    featured: bool | None = None,
    search: str | None = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
) -> list[ProjectListOut]:
    stmt = _project_stmt()
    if category:
        stmt = stmt.where(Project.category == category)
    if featured is not None:
        stmt = stmt.where(Project.featured == featured)
    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Project.title.ilike(pattern),
                Project.technologies.any(ProjectTechnology.name.ilike(pattern)),
            )
        )
    stmt = stmt.order_by(Project.sort_order.asc(), Project.created_at.desc()).limit(limit).offset(offset)
    result = await db.execute(stmt)
    return [ProjectListOut.model_validate(project) for project in result.scalars().unique().all()]


@router.get("/{project_id}", response_model=ProjectOut)
async def get_project(project_id: UUID, db: AsyncSession = Depends(get_db)) -> ProjectOut:
    return await _serialize_project(db, project_id)


@router.get("/slug/{slug}", response_model=ProjectOut)
async def get_project_by_slug(slug: str, db: AsyncSession = Depends(get_db)) -> ProjectOut:
    from sqlalchemy import select
    stmt = _project_stmt().where(Project.slug == slug)
    result = await db.execute(stmt)
    project = result.scalars().first()
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return ProjectOut.model_validate(project)


@router.post("", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
async def create_project(
    body: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> ProjectOut:
    project = Project(
        title=body.title,
        category=body.category,
        problem=body.problem,
        solution=body.solution,
        lessons=body.lessons,
        hero_outcome=body.hero_outcome,
        quick_snapshot=body.quick_snapshot,
        overview=body.overview,
        goals=body.goals,
        planning=body.planning,
        solution_design=body.solution_design,
        implementation=body.implementation,
        challenges=body.challenges,
        results=body.results,
        reflection=body.reflection,
        status=body.status,
        duration=body.duration,
        start_date=body.start_date,
        end_date=body.end_date,
        team_size=body.team_size,
        my_role=body.my_role,
        top_achievements=body.top_achievements,
        cta=body.cta,
        github_url=body.github_url,
        demo_url=body.demo_url,
        featured=body.featured,
        sort_order=body.sort_order,
        slug=body.slug,
    )
    project.technologies = [
        ProjectTechnology(name=item.name, sort_order=item.sort_order) for item in body.technologies
    ]
    project.media = _build_project_media(body.media)
    project.image_url = _primary_image_url(list(project.media))
    db.add(project)
    await db.flush()
    await db.commit()
    return await _serialize_project(db, project.id)


@router.put("/{project_id}", response_model=ProjectOut)
async def update_project(
    project_id: UUID,
    body: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> ProjectOut:
    project = await _get_project(db, project_id)
    
    paths_to_delete: list[str] = []
    
    # Clean up old media images that are being removed
    old_media_urls = {media.image_url for media in project.media}
    new_media_urls = {item.image_url for item in body.media}
    removed_urls = old_media_urls - new_media_urls
    for url in removed_urls:
        if url:
            path = extract_storage_path_from_url(url)
            if path:
                paths_to_delete.append(path)
    
    # Delete from storage
    if paths_to_delete:
        delete_media_files(paths_to_delete)
    
    project.title = body.title
    project.category = body.category
    project.problem = body.problem
    project.solution = body.solution
    project.lessons = body.lessons
    _apply_case_study_fields(project, body)
    project.slug = body.slug
    project.github_url = body.github_url
    project.demo_url = body.demo_url
    project.featured = body.featured
    project.sort_order = body.sort_order
    project.technologies = [
        ProjectTechnology(name=item.name, sort_order=item.sort_order) for item in body.technologies
    ]
    project.media = _build_project_media(body.media)
    project.image_url = _primary_image_url(list(project.media))
    await db.commit()
    return await _serialize_project(db, project_id)


@router.delete("/{project_id}")
async def delete_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> dict[str, str]:
    project = await _get_project(db, project_id)

    # Collect all image URLs to delete from storage
    paths_to_delete: list[str] = []

    # Delete primary image if exists
    if project.image_url:
        path = extract_storage_path_from_url(project.image_url)
        if path:
            paths_to_delete.append(path)

    # Delete all media images
    for media in project.media:
        if media.image_url:
            path = extract_storage_path_from_url(media.image_url)
            if path:
                paths_to_delete.append(path)

    # Delete from storage
    if paths_to_delete:
        delete_media_files(paths_to_delete)

    await db.delete(project)
    await db.commit()
    return {"message": "Project deleted"}


@router.post("/{project_id}/image")
async def upload_project_image(
    project_id: UUID,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> dict[str, str]:
    project = await _get_project(db, project_id)
    url = storage_upload_project_image(str(project_id), await file.read(), file.content_type)
    project.image_url = url
    await db.commit()
    return {"image_url": url}


@router.delete("/{project_id}/image")
async def delete_project_image(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> dict[str, str | None]:
    project = await _get_project(db, project_id)
    storage_delete_project_image(str(project_id))
    project.image_url = None
    await db.commit()
    return {"image_url": None}


@router.post("/{project_id}/media", response_model=ProjectOut)
async def replace_project_media(
    project_id: UUID,
    body: ProjectMediaReplaceRequest = Body(...),
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> ProjectOut:
    project = await _get_project(db, project_id)
    project.media = _build_project_media(body.media)
    project.image_url = _primary_image_url(list(project.media))
    await db.commit()
    return await _serialize_project(db, project_id)
