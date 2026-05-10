from __future__ import annotations

from pathlib import Path
from typing import Any, cast
from urllib.parse import unquote, urlparse
from uuid import uuid4

from supabase import Client, create_client

from app.core.config import settings

BUCKET = settings.supabase_storage_bucket
_supabase: Client | None = None

if settings.supabase_url and settings.supabase_service_key:
    _supabase = create_client(settings.supabase_url, settings.supabase_service_key)


def _client() -> Client:
    if _supabase is None:
        raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_KEY must be configured before using storage endpoints.")
    return _supabase


def upload_project_image(project_id: str, file_bytes: bytes, content_type: str | None) -> str:
    client = _client()
    path = f"project-images/{project_id}.jpg"
    client.storage.from_(BUCKET).upload(
        path=path,
        file=file_bytes,
        file_options=cast(dict[str, Any], {"content-type": content_type or "application/octet-stream", "upsert": True}),
    )
    return client.storage.from_(BUCKET).get_public_url(path)


def delete_project_image(project_id: str) -> None:
    client = _client()
    path = f"project-images/{project_id}.jpg"
    client.storage.from_(BUCKET).remove([path])


def upload_media_file(scope: str, file_bytes: bytes, content_type: str | None, filename: str | None = None) -> str:
    client = _client()
    extension = "jpg"
    if filename and "." in filename:
        extension = Path(filename).suffix.lstrip(".").lower() or extension
    elif content_type and "/" in content_type:
        extension = content_type.split("/")[-1].lower()
    if extension == "jpeg":
        extension = "jpg"
    path = f"{scope}/{uuid4().hex}.{extension}"
    client.storage.from_(BUCKET).upload(
        path=path,
        file=file_bytes,
        file_options=cast(dict[str, Any], {"content-type": content_type or "application/octet-stream", "upsert": False}),
    )
    return client.storage.from_(BUCKET).get_public_url(path)


def extract_storage_path_from_url(url: str) -> str | None:
    parsed = urlparse(url)
    marker = f"/storage/v1/object/public/{BUCKET}/"
    marker_index = parsed.path.find(marker)
    if marker_index < 0:
        return None
    path = parsed.path[marker_index + len(marker) :].strip("/")
    return unquote(path) if path else None


def delete_media_files(paths: list[str]) -> None:
    if not paths:
        return
    client = _client()
    client.storage.from_(BUCKET).remove(paths)


