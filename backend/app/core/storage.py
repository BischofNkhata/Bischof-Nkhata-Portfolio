"""Local filesystem storage backend.

Files are saved under  backend/uploads/<scope>/<uuid>.<ext>
and served by FastAPI's StaticFiles mount at  /uploads/...

The public URL returned is:
    {LOCAL_STORAGE_BASE_URL}/uploads/<scope>/<uuid>.<ext>

Set LOCAL_STORAGE_BASE_URL in .env to match wherever the backend is
reachable (e.g. http://localhost:8000 in dev, or your production domain).
"""

from __future__ import annotations

import logging
import os
from pathlib import Path
from urllib.parse import urlparse, unquote
from uuid import uuid4

from app.core.config import settings

logger = logging.getLogger(__name__)

# Root folder where all uploads live — sibling of the `app/` package
UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"


def _ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def _public_url(relative_path: str) -> str:
    """Build the full public URL for a stored file."""
    base = settings.local_storage_base_url.rstrip("/")
    return f"{base}/uploads/{relative_path}"


def _relative_path_from_url(url: str) -> str | None:
    """
    Given a URL like http://localhost:8000/uploads/projects/abc.jpg
    return the relative path  projects/abc.jpg  (no leading slash).
    Returns None if the URL doesn't look like a local upload.
    """
    parsed = urlparse(url)
    prefix = "/uploads/"
    if prefix not in parsed.path:
        return None
    idx = parsed.path.find(prefix)
    rel = parsed.path[idx + len(prefix):].strip("/")
    return unquote(rel) if rel else None


# ── Public API used by uploads.py ────────────────────────────────────────────

def upload_media_file(
    scope: str,
    file_bytes: bytes,
    content_type: str | None,
    filename: str | None = None,
) -> str:
    """Save an image file and return its public URL."""
    extension = "jpg"
    if filename and "." in filename:
        extension = Path(filename).suffix.lstrip(".").lower() or extension
    elif content_type and "/" in content_type:
        extension = content_type.split("/")[-1].lower()
    if extension == "jpeg":
        extension = "jpg"

    dest_dir = UPLOAD_ROOT / scope
    _ensure_dir(dest_dir)
    filename_on_disk = f"{uuid4().hex}.{extension}"
    (dest_dir / filename_on_disk).write_bytes(file_bytes)

    return _public_url(f"{scope}/{filename_on_disk}")


def upload_pdf_file(
    scope: str,
    file_bytes: bytes,
    filename: str | None = None,
) -> str:
    """Save a PDF file and return its public URL."""
    safe_name = Path(filename).name if filename else "report.pdf"
    dest_dir = UPLOAD_ROOT / scope / "pdfs"
    _ensure_dir(dest_dir)
    filename_on_disk = f"{uuid4().hex}_{safe_name}"
    (dest_dir / filename_on_disk).write_bytes(file_bytes)

    return _public_url(f"{scope}/pdfs/{filename_on_disk}")


def extract_storage_path_from_url(url: str) -> str | None:
    """Return the relative path portion of a local upload URL, or None."""
    return _relative_path_from_url(url)


def delete_media_files(paths: list[str]) -> None:
    """Delete files by their relative path (e.g. 'projects/abc.jpg')."""
    for rel in paths:
        target = UPLOAD_ROOT / rel
        try:
            target.unlink(missing_ok=True)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Could not delete upload file %s: %s", target, exc)


def upload_project_image(project_id: str, file_bytes: bytes, content_type: str | None) -> str:
    """Legacy helper kept for API compatibility."""
    return upload_media_file("projects", file_bytes, content_type, f"{project_id}.jpg")


def delete_project_image(project_id: str) -> None:
    """Legacy helper kept for API compatibility."""
    delete_media_files([f"projects/{project_id}.jpg"])
