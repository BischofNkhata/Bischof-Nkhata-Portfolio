from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_admin, get_db
from app.core.storage import delete_media_files, extract_storage_path_from_url, upload_media_file, upload_pdf_file
from app.models import LabMedia, LabStepMedia, Project, ProjectMedia

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])

_ALLOWED_SCOPES = {"projects", "labs", "lab-steps", "general"}
_ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
_MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
_MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024


class UploadCleanupRequest(BaseModel):
    urls: list[str]


class UploadCleanupResponse(BaseModel):
    deleted: list[str]
    referenced: list[str]
    invalid: list[str]


async def _is_referenced(db: AsyncSession, image_url: str) -> bool:
    checks = (
        select(Project.id).where(Project.image_url == image_url).limit(1),
        select(ProjectMedia.id).where(ProjectMedia.image_url == image_url).limit(1),
        select(LabMedia.id).where(LabMedia.image_url == image_url).limit(1),
        select(LabStepMedia.id).where(LabStepMedia.image_url == image_url).limit(1),
    )
    for stmt in checks:
        result = await db.execute(stmt)
        if result.scalar_one_or_none() is not None:
            return True
    return False


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    scope: str = Form("general"),
    _: str = Depends(get_current_admin),
) -> dict[str, str]:
    normalized_scope = scope.strip().lower()
    if normalized_scope not in _ALLOWED_SCOPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid upload scope")

    if (file.content_type or "").lower() not in _ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only JPEG, PNG, WEBP, and GIF images are allowed")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File is empty")

    if len(file_bytes) > _MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File exceeds 5MB size limit")

    try:
        url = upload_media_file(normalized_scope, file_bytes, file.content_type, file.filename)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Storage upload failed: {exc}") from exc

    return {"url": url}


@router.post("/cleanup", response_model=UploadCleanupResponse)
async def cleanup_orphaned_uploads(
    body: UploadCleanupRequest,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(get_current_admin),
) -> UploadCleanupResponse:
    deleted: list[str] = []
    referenced: list[str] = []
    invalid: list[str] = []
    paths_to_delete: list[str] = []

    for url in dict.fromkeys(body.urls):
        path = extract_storage_path_from_url(url)
        if path is None:
            invalid.append(url)
            continue

        has_valid_prefix = any(path.startswith(f"{scope}/") for scope in _ALLOWED_SCOPES)
        if not has_valid_prefix:
            invalid.append(url)
            continue

        if await _is_referenced(db, url):
            referenced.append(url)
            continue

        paths_to_delete.append(path)
        deleted.append(url)

    delete_media_files(paths_to_delete)
    return UploadCleanupResponse(deleted=deleted, referenced=referenced, invalid=invalid)


@router.post("/pdf")
async def upload_pdf(
    file: UploadFile = File(...),
    _: str = Depends(get_current_admin),
) -> dict[str, str]:
    content_type = (file.content_type or "").lower()
    if content_type != "application/pdf":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only PDF files are allowed")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File is empty")

    if len(file_bytes) > _MAX_PDF_SIZE_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File exceeds 20MB size limit")

    try:
        url = upload_pdf_file("labs", file_bytes, file.filename)
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Storage upload failed") from exc

    return {"url": url}



