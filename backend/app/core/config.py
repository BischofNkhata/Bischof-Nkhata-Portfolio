from dataclasses import dataclass
import os
from pathlib import Path
from typing import List

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


def _split_csv(value: str | None, default: List[str]) -> List[str]:
    if not value:
        return default
    return [item.strip() for item in value.split(",") if item.strip()]


def _as_bool(value: str | None, default: bool) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Settings:
    database_url: str = os.getenv("DATABASE_URL", "")
    db_pool_pre_ping: bool = _as_bool(os.getenv("DB_POOL_PRE_PING"), True)
    db_pool_recycle_seconds: int = int(os.getenv("DB_POOL_RECYCLE_SECONDS", "300"))
    db_pool_size: int = int(os.getenv("DB_POOL_SIZE", "5"))
    db_max_overflow: int = int(os.getenv("DB_MAX_OVERFLOW", "10"))
    db_pool_timeout_seconds: int = int(os.getenv("DB_POOL_TIMEOUT_SECONDS", "30"))
    supabase_url: str = os.getenv("SUPABASE_URL", "")
    supabase_service_key: str = os.getenv("SUPABASE_SERVICE_KEY", "")
    supabase_storage_bucket: str = os.getenv("SUPABASE_STORAGE_BUCKET", "portfolio")
    # Local filesystem storage — base URL the frontend uses to reach uploaded files
    local_storage_base_url: str = os.getenv("LOCAL_STORAGE_BASE_URL", "http://localhost:8000")
    secret_key: str = os.getenv("SECRET_KEY", "replace-with-a-long-random-string-at-least-32-chars")
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    # SMTP / email
    smtp_host: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port: int = int(os.getenv("SMTP_PORT", "587"))
    smtp_user: str = os.getenv("SMTP_USER", "")
    smtp_password: str = os.getenv("SMTP_PASSWORD", "")
    contact_email_to: str = os.getenv("CONTACT_EMAIL_TO", "gandagilibati@gmail.com")
    allowed_origins: list[str] = None  # type: ignore[assignment]

    def __post_init__(self):
        object.__setattr__(self, "allowed_origins", _split_csv(
            os.getenv("ALLOWED_ORIGINS"),
            ["http://localhost:5173"],
        ))


settings = Settings()
