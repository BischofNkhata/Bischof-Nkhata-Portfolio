# Portfolio Simplification Plan

## Top-Level Overview

Simplify the public-facing portfolio so that:
- **Projects** show only title, summary, and a screenshot gallery; the detail page adds a live project link.
- **Labs** each carry a PDF report; clicking a lab card opens a dedicated page that embeds the PDF for in-browser reading with a download button.
- **Contact form** sends an email to `gandagilibati@gmail.com` (via SMTP) instead of displaying messages in the admin UI; messages are still silently saved in the database as a backup.
- **Admin Messages page** is removed (no longer needed since you check email).
- All complex case-study sections (goals, challenges, implementation, etc.) are stripped from the public project detail page.

The backend model schema is intentionally **not changed** — only the minimum required fields are used and a `pdf_url` column is added to labs. The admin forms will need updating to match the simplified data shapes.

---

## Sub-Tasks

---

### Sub-Task 1 — Add `pdf_url` field to the Lab model & schema

**Intent**
Labs must store a PDF URL so the detail page can render/download it. This is the only database change required.

**Expected Outcomes**
- `labs` table gains a nullable `pdf_url TEXT` column.
- `LabOut` / `LabCreate` / `LabUpdate` Pydantic schemas expose `pdf_url`.
- `mapLab` in `frontend/src/utils/api.ts` maps the new field to the `Lab` TypeScript type.
- `Lab` interface in `frontend/src/types/index.ts` includes `pdf_url?: string`.
- Running `init_db` (or `ensure_lab_columns`) creates the column automatically on SQLite without migration.

**Todo List**
- [ ] Add `pdf_url: Mapped[str | None]` column to `Lab` model in `backend/app/models/lab.py`
- [ ] Add `pdf_url` to the column list guarded in `ensure_lab_columns()` inside `backend/app/db/init_db.py` so it is auto-added on existing DBs
- [ ] Add `pdf_url: str | None` to `LabCreate`, `LabUpdate`, and `LabOut` in `backend/app/schemas/lab.py`
- [ ] Add `pdf_url?: string` to the `Lab` interface in `frontend/src/types/index.ts`
- [ ] Update `mapLab()` in `frontend/src/utils/api.ts` to include `pdf_url` from the backend response
- [ ] Update `LabUpsertInput` in `frontend/src/utils/api.ts` to include `pdf_url?: string`

**Relevant Context**
- `backend/app/models/lab.py` — `Lab` model
- `backend/app/db/init_db.py` — `ensure_lab_columns()` handles schema migrations for SQLite
- `backend/app/schemas/lab.py` — Pydantic schemas
- `frontend/src/types/index.ts` — `Lab` interface
- `frontend/src/utils/api.ts` — `BackendLab`, `mapLab`, `LabUpsertInput`

**Status** — `[ ] pending`

---

### Sub-Task 2 — Add PDF upload endpoint to the backend

**Intent**
The admin needs to upload a PDF file for each lab. Currently uploads only accept images. A new endpoint (or an extension to the existing upload route) must accept `application/pdf` files and return a URL, stored in Supabase storage (or locally for dev).

**Expected Outcomes**
- `POST /api/uploads/pdf` accepts a PDF file (admin only), validates content type and size, stores it, and returns `{ "url": "..." }`.
- File size limit: 20 MB (PDFs can be larger than images).
- Scope is fixed to `"labs"`.
- The frontend `api.ts` gains an `uploadAdminPdf(file, onProgress?)` function that calls this endpoint.

**Todo List**
- [ ] In `backend/app/core/storage.py`, add `upload_pdf_file(lab_id, file_bytes, filename)` helper that stores under `labs/pdfs/`
- [ ] In `backend/app/api/uploads.py`, add `POST /api/uploads/pdf` route: validate content type is `application/pdf`, size ≤ 20 MB, upload, return URL
- [ ] In `frontend/src/utils/api.ts`, add `uploadAdminPdf(file: File, onProgress?)` function (mirrors existing `uploadAdminImage` but targets `/api/uploads/pdf`)

**Relevant Context**
- `backend/app/core/storage.py` — `upload_media_file` pattern to follow
- `backend/app/api/uploads.py` — existing upload route for images
- `frontend/src/utils/api.ts` — `uploadAdminImage` function to mirror

**Status** — `[ ] pending`

---

### Sub-Task 3 — Simplify the Project detail page

**Intent**
Strip `ProjectDetail.tsx` down to: title, a short summary (the `problem` field, renamed to "About this project"), a screenshot gallery (all `media` images), and a "View Live Project" link using `demo_url`. Remove the entire case-study rendering (sidebar, tabs, sections, markdown parsing, tool hints, etc.).

**Expected Outcomes**
- `/projects/:id` shows: page header with title + category badge, a summary paragraph, a responsive image grid, and (if `demo_url` exists) a "View Live Project" button.
- Clicking any image opens it in a fullscreen lightbox (simple overlay with close button — retain the existing zoom modal pattern, just stripped to its minimum).
- No sidebar, no section tabs, no markdown sections rendered.
- `ProjectCard` remains unchanged (it already shows image + title correctly).

**Todo List**
- [ ] Replace the body of `ProjectDetail.tsx` with the simplified layout described above
- [ ] Retain the lightbox/zoom modal for images (click image → fullscreen overlay with close)
- [ ] Display `demo_url` as a "View Live Project →" button/link at the bottom (hidden if null)
- [ ] Remove the now-unused imports (markdown helpers, sidebar logic, tool hints, etc.)

**Relevant Context**
- `frontend/src/pages/ProjectDetail.tsx` — full replacement
- `frontend/src/types/index.ts` — `Project.problem`, `Project.media`, `Project.demo_url`
- `frontend/src/utils/api.ts` — `fetchProjectById`

**Status** — `[ ] pending`

---

### Sub-Task 4 — Simplify the Lab card and replace the Lab detail page with a PDF viewer

**Intent**
- The `LabCard` should display only: thumbnail image (first media item), and title.
- The `LabDetail` page is replaced with a simple document viewer: title + `objective` as summary, an `<iframe>` or `<embed>` embedding the PDF, and a download button. If no PDF has been uploaded yet, show a placeholder message.

**Expected Outcomes**
- `LabCard` shows image and title only (remove tool badges, step count, objective line-clamp).
- `/labs/:id` page shows: title, one-line summary (objective), an embedded PDF viewer (`<iframe src={pdf_url}>` filling the viewport height), and a "Download PDF" link.
- If `pdf_url` is null, the page shows a "PDF not yet available" message.

**Todo List**
- [ ] Simplify `frontend/src/components/LabCard.tsx` to show only image + title (remove tool badges, step count, objective text)
- [ ] Replace `frontend/src/pages/LabDetail.tsx` with the PDF viewer layout

**Relevant Context**
- `frontend/src/components/LabCard.tsx`
- `frontend/src/pages/LabDetail.tsx`
- `frontend/src/types/index.ts` — `Lab.pdf_url`

**Status** — `[ ] pending`

---

### Sub-Task 5 — Wire up email sending on contact form submission

**Intent**
When a user submits the contact form, the backend should send an email to the portfolio owner using SMTP (Python's built-in `smtplib` + `ssl` — no new dependencies). The message is still saved to the database as a silent backup. Use Gmail SMTP as the default (works with an App Password).

**Expected Outcomes**
- `backend/.env` gains `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `CONTACT_EMAIL_TO` variables.
- `backend/app/core/config.py` exposes those five settings.
- A new `backend/app/core/email.py` module contains `send_contact_email(name, email, subject, message)` using `smtplib`.
- `POST /api/contact` saves the record first, then fires the email (fire-and-forget in an `asyncio` task so a slow SMTP server does not delay the HTTP response). If the email fails it logs the error but still returns 200.
- `backend/.env.example` documents the new SMTP variables.

**Todo List**
- [ ] Add SMTP settings to `backend/app/core/config.py`
- [ ] Create `backend/app/core/email.py` with `send_contact_email()` using `smtplib.SMTP_SSL` / `SMTP.starttls`
- [ ] Update `POST /api/contact` in `backend/app/api/contact.py` to call `send_contact_email` as a background task after saving
- [ ] Add SMTP env vars to `backend/.env` (filled in with placeholders) and to `backend/.env.example`

**Relevant Context**
- `backend/app/core/config.py` — settings dataclass to extend
- `backend/app/core/email.py` — new file
- `backend/app/api/contact.py` — `submit_contact` endpoint
- Python stdlib `smtplib`, `email.mime.text`, `email.mime.multipart` — no pip install needed

**Status** — `[ ] pending`

---

### Sub-Task 6 — Remove Admin Messages UI

**Intent**
Since messages are now checked via email, the admin messages page (`AdminMessages.tsx`) and its route/link are no longer needed. The backend endpoints and DB table are kept (silent backup), but the frontend UI and navigation are removed.

**Expected Outcomes**
- `AdminMessages.tsx` page is deleted.
- The `/admin/messages` route is removed from `App.tsx`.
- The "Messages" stat card is removed from `AdminDashboard.tsx`.
- The `AdminSidebar` (if it links to messages) has that link removed.
- The `fetchContactMessages`, `markContactMessageRead`, `deleteContactMessage` functions remain in `api.ts` (they're still valid backend endpoints) but are no longer called from any page.

**Todo List**
- [ ] Delete `frontend/src/pages/admin/AdminMessages.tsx`
- [ ] Remove the `/admin/messages` route and `AdminMessages` import from `frontend/src/App.tsx`
- [ ] Remove the "Messages" stat card from `frontend/src/pages/admin/AdminDashboard.tsx`
- [ ] Check `frontend/src/components/AdminSidebar.tsx` and remove any Messages navigation link
- [ ] Remove `unread_messages` from the stats display (the backend `StatsOut` schema and endpoint can stay untouched)

**Relevant Context**
- `frontend/src/pages/admin/AdminMessages.tsx` — delete
- `frontend/src/App.tsx` — route cleanup
- `frontend/src/pages/admin/AdminDashboard.tsx` — stat card removal
- `frontend/src/components/AdminSidebar.tsx` — nav link removal

**Status** — `[ ] pending`

---

### Sub-Task 7 — Add PDF upload field to AdminLabs form

**Intent**
The admin labs management page needs a field to upload a PDF for each lab, so `pdf_url` can be set. This closes the loop on Sub-Tasks 1 & 2.

**Expected Outcomes**
- In `AdminLabs.tsx`, each lab form has a "Lab Report (PDF)" file input.
- On file select, it calls `uploadAdminPdf()` and stores the returned URL in the form state as `pdf_url`.
- On save (create/update), `pdf_url` is sent in the payload.
- Existing PDF (if any) is shown as a link with a "Replace" button.

**Todo List**
- [ ] Read `frontend/src/pages/admin/AdminLabs.tsx` to understand the existing form structure
- [ ] Add a PDF file input section to the lab form (upload on select, show existing link, allow replacement)
- [ ] Wire `pdf_url` into `createLab` / `updateLab` payloads via `LabUpsertInput`

**Relevant Context**
- `frontend/src/pages/admin/AdminLabs.tsx` — lab form to extend
- `frontend/src/utils/api.ts` — `uploadAdminPdf`, `LabUpsertInput`, `createLab`, `updateLab`

**Status** — `[ ] pending`
