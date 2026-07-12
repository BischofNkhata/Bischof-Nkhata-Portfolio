from uuid import UUID

from fastapi import APIRouter, Body, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_admin, get_db
from app.api.helpers import scalar_one_or_404
from app.core.storage import delete_media_files, extract_storage_path_from_url
from app.models import Lab, LabMedia, LabStep, LabStepMedia, LabTool
from app.schemas import LabCreate, LabListOut, LabMediaIn, LabOut, LabStepMediaIn, LabUpdate

router = APIRouter(prefix="/api/labs", tags=["Labs"])


class LabMediaReplaceRequest(BaseModel):
    media: list[LabMediaIn] = []


class LabStepMediaReplaceRequest(BaseModel):
    step_media: list[LabStepMediaIn] = []


def _lab_stmt():
    return select(Lab).options(
        selectinload(Lab.tools),
        selectinload(Lab.media),
        selectinload(Lab.steps).selectinload(LabStep.media),
    )


async def _get_lab(session: AsyncSession, lab_id: UUID) -> Lab:
    return await scalar_one_or_404(session, _lab_stmt().where(Lab.id == lab_id), "Lab not found")


async def _serialize_lab(session: AsyncSession, lab_id: UUID) -> LabOut:
    lab = await _get_lab(session, lab_id)
    return LabOut.model_validate(lab)


def _build_tools(items):
    return [LabTool(name=item.name, sort_order=item.sort_order) for item in items]


def _build_steps(items):
    return [LabStep(step_number=item.step_number, description=item.description) for item in items]


def _build_media(items):
    return [LabMedia(image_url=item.image_url, caption=item.caption, sort_order=item.sort_order) for item in items]


def _validate_unique_step_numbers(items) -> None:
    step_numbers = [item.step_number for item in items]
    if len(step_numbers) != len(set(step_numbers)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Step numbers must be unique within a lab",
        )


@router.get("", response_model=list[LabListOut])
async def list_labs(db: AsyncSession = Depends(get_db)) -> list[LabListOut]:
    result = await db.execute(_lab_stmt().order_by(Lab.sort_order.asc()))
    return [LabListOut.model_validate(lab) for lab in result.scalars().unique().all()]


@router.get("/{lab_id}", response_model=LabOut)
async def get_lab(lab_id: UUID, db: AsyncSession = Depends(get_db)) -> LabOut:
    return await _serialize_lab(db, lab_id)


@router.get("/slug/{slug}", response_model=LabOut)
async def get_lab_by_slug(slug: str, db: AsyncSession = Depends(get_db)) -> LabOut:
    from sqlalchemy import select
    stmt = _lab_stmt().where(Lab.slug == slug)
    result = await db.execute(stmt)
    lab = result.scalars().first()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab not found")
    return LabOut.model_validate(lab)


@router.post("", response_model=LabOut, status_code=status.HTTP_201_CREATED)
async def create_lab(
    body: LabCreate,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> LabOut:
    _validate_unique_step_numbers(body.steps)

    lab = Lab(
        title=body.title,
        objective=body.objective,
        commands=body.commands,
        pdf_url=body.pdf_url,
        outcome=body.outcome,
        results=body.results,
        discussion=body.discussion,
        conclusion=body.conclusion,
        slug=body.slug,
        sort_order=body.sort_order,
    )
    lab.tools = _build_tools(body.tools)
    lab.steps = _build_steps(body.steps)
    lab.media = _build_media(body.media)
    db.add(lab)
    await db.flush()

    if body.step_media:
        created_step_ids = {step.id for step in lab.steps}
        resolved = []
        for item in body.step_media:
            if item.lab_step_id in created_step_ids:
                resolved.append(
                    LabStepMedia(
                        lab_step_id=item.lab_step_id,
                        image_url=item.image_url,
                        caption=item.caption,
                        sort_order=item.sort_order,
                    )
                )
        if resolved:
            db.add_all(resolved)

    await db.commit()
    return await _serialize_lab(db, lab.id)


@router.put("/{lab_id}", response_model=LabOut)
async def update_lab(
    lab_id: UUID,
    body: LabUpdate,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> LabOut:
    lab = await _get_lab(db, lab_id)
    _validate_unique_step_numbers(body.steps)

    old_step_ids = [step.id for step in lab.steps]
    
    paths_to_delete: list[str] = []
    
    # Clean up old lab media images that are being removed
    old_media_urls = {media.image_url for media in lab.media}
    new_media_urls = {item.image_url for item in body.media}
    removed_media_urls = old_media_urls - new_media_urls
    for url in removed_media_urls:
        if url:
            path = extract_storage_path_from_url(url)
            if path:
                paths_to_delete.append(path)
    
    # Clean up old step media images
    for step in lab.steps:
        for media in step.media:
            if media.image_url:
                path = extract_storage_path_from_url(media.image_url)
                if path:
                    paths_to_delete.append(path)
    
    # Delete from storage
    if paths_to_delete:
        delete_media_files(paths_to_delete)

    lab.title = body.title
    lab.objective = body.objective
    lab.commands = body.commands
    lab.pdf_url = body.pdf_url
    lab.outcome = body.outcome
    lab.results = body.results
    lab.discussion = body.discussion
    lab.conclusion = body.conclusion
    lab.slug = body.slug
    lab.sort_order = body.sort_order
    lab.tools = _build_tools(body.tools)
    lab.media = _build_media(body.media)

    # Flush step deletions before inserting replacements to avoid transient
    # duplicate (lab_id, step_number) rows during the same unit of work.
    lab.steps = []
    await db.flush()
    lab.steps = _build_steps(body.steps)

    await db.flush()

    if body.step_media:
        new_step_ids = [step.id for step in lab.steps]
        id_map = {old_id: new_step_ids[index] for index, old_id in enumerate(old_step_ids[: len(new_step_ids)])}
        resolved = []
        for item in body.step_media:
            resolved_step_id = id_map.get(item.lab_step_id, item.lab_step_id)
            if resolved_step_id in new_step_ids:
                resolved.append(
                    LabStepMedia(
                        lab_step_id=resolved_step_id,
                        image_url=item.image_url,
                        caption=item.caption,
                        sort_order=item.sort_order,
                    )
                )
        if resolved:
            db.add_all(resolved)

    await db.commit()
    return await _serialize_lab(db, lab_id)


@router.delete("/{lab_id}")
async def delete_lab(
    lab_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> dict[str, str]:
    lab = await _get_lab(db, lab_id)
    
    # Collect all image URLs to delete from storage
    paths_to_delete: list[str] = []
    
    # Delete lab media images
    for media in lab.media:
        if media.image_url:
            path = extract_storage_path_from_url(media.image_url)
            if path:
                paths_to_delete.append(path)
    
    # Delete step media images
    for step in lab.steps:
        for media in step.media:
            if media.image_url:
                path = extract_storage_path_from_url(media.image_url)
                if path:
                    paths_to_delete.append(path)
    
    # Delete from storage
    if paths_to_delete:
        delete_media_files(paths_to_delete)
    
    await db.delete(lab)
    await db.commit()
    return {"message": "Lab deleted"}


@router.post("/{lab_id}/media", response_model=LabOut)
async def replace_lab_media(
    lab_id: UUID,
    body: LabMediaReplaceRequest = Body(...),
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> LabOut:
    lab = await _get_lab(db, lab_id)
    
    paths_to_delete: list[str] = []
    
    # Clean up old media images that are being removed
    old_media_urls = {media.image_url for media in lab.media}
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
    
    lab.media = _build_media(body.media)
    await db.commit()
    return await _serialize_lab(db, lab_id)


@router.post("/{lab_id}/step-media", response_model=LabOut)
async def replace_lab_step_media(
    lab_id: UUID,
    body: LabStepMediaReplaceRequest = Body(...),
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> LabOut:
    lab = await _get_lab(db, lab_id)
    step_ids = {step.id for step in lab.steps}
    invalid = [item.lab_step_id for item in body.step_media if item.lab_step_id not in step_ids]
    if invalid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="One or more step IDs do not belong to this lab")

    if step_ids:
        # Collect all current image URLs to check for removal
        from sqlalchemy import select
        stmt = select(LabStepMedia.image_url).where(LabStepMedia.lab_step_id.in_(step_ids))
        result = await db.execute(stmt)
        old_urls = {row[0] for row in result.all() if row[0]}
        
        new_urls = {item.image_url for item in body.step_media}
        removed_urls = old_urls - new_urls
        
        paths_to_delete: list[str] = []
        for url in removed_urls:
            path = extract_storage_path_from_url(url)
            if path:
                paths_to_delete.append(path)
        
        if paths_to_delete:
            delete_media_files(paths_to_delete)

        await db.execute(LabStepMedia.__table__.delete().where(LabStepMedia.lab_step_id.in_(step_ids)))
    for item in body.step_media:
        db.add(
            LabStepMedia(
                lab_step_id=item.lab_step_id,
                image_url=item.image_url,
                caption=item.caption,
                sort_order=item.sort_order,
            )
        )
    await db.commit()
    return await _serialize_lab(db, lab_id)
