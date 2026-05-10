# Backend API

This backend follows the models, schemas, and API contracts defined in `BACKEND.md`.

## Structure

- `app/models/` - SQLAlchemy 2.x models split by domain.
- `app/schemas/` - Pydantic request/response schemas split by domain.
- `app/api/` - FastAPI route modules (`auth`, `projects`, `blog`, `labs`, `contact`, `stats`).
- `app/db/` - async DB session and initialization helpers.
- `scripts/validate_models.py` - smoke test that imports all modules and prints registered tables.

## Quick Validation

Run this from `backend/` after installing dependencies:

```bash
python scripts/validate_models.py
```

## Initialize Database

1. Copy env template and fill secrets in `backend/.env`.
2. Run DB init command from `backend/`.

```bash
python -m app.db.init_db
```

To create an admin during initialization:

```bash
python -m app.db.init_db --seed-admin --admin-username admin
```

## Project Media Sections Migration

If your database already exists, run this one-time migration to add `project_media.section`:

```bash
python scripts/migrate_project_media_sections.py
```

## Project Case-Study Text Migration

If your database already exists, run this one-time migration to add the new case-study text columns:

```bash
python scripts/migrate_project_case_study_fields.py
```

## Run API

```bash
uvicorn app.main:app --reload
```

## Connection Stability (Supabase/Postgres)

If you see intermittent errors like `ConnectionDoesNotExistError`, tune these env vars in `backend/.env`:

- `DB_POOL_PRE_PING=true`
- `DB_POOL_RECYCLE_SECONDS=300`
- `DB_POOL_SIZE=5`
- `DB_MAX_OVERFLOW=10`
- `DB_POOL_TIMEOUT_SECONDS=30`

These reduce stale pooled-connection reuse after idle network/pooler resets.

## Storage Uploads (Supabase Bucket)

Uploads use `SUPABASE_STORAGE_BUCKET` from `backend/.env`.

- Default: `portfolio`
- If your bucket has a different name, set it explicitly, for example:
  - `SUPABASE_STORAGE_BUCKET=portfolio-media`

If you see `Bucket not found`, confirm the bucket exists in Supabase Storage and matches this env var.

