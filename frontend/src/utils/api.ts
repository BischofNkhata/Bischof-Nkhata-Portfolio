import type {
  ContactMessage,
  ContentImage,
  Lab,
  Project,
  ProjectMediaItem,
  ProjectMediaSection,
  Technology,
} from '../types';

export const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000';

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const LIST_CACHE_TTL_MS = 20_000;
const listCache = new Map<string, { expiresAt: number; value: unknown }>();
const inFlightListRequests = new Map<string, Promise<unknown>>();

function getCachedList<T>(key: string): T | null {
  const cached = listCache.get(key);
  if (!cached) return null;
  if (Date.now() > cached.expiresAt) {
    listCache.delete(key);
    return null;
  }
  return cached.value as T;
}

function setCachedList<T>(key: string, value: T): void {
  listCache.set(key, { expiresAt: Date.now() + LIST_CACHE_TTL_MS, value });
}

function clearCachedList(prefix: string): void {
  for (const key of listCache.keys()) {
    if (key.startsWith(prefix)) {
      listCache.delete(key);
    }
  }
}

function getInFlightList<T>(key: string): Promise<T> | null {
  const existing = inFlightListRequests.get(key);
  return existing ? (existing as Promise<T>) : null;
}

function setInFlightList<T>(key: string, promise: Promise<T>): Promise<T> {
  inFlightListRequests.set(key, promise);
  promise.finally(() => {
    if (inFlightListRequests.get(key) === promise) {
      inFlightListRequests.delete(key);
    }
  });
  return promise;
}

function getNetworkErrorMessage(): string {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'You appear to be offline. Check your connection and try again.';
  }
  return 'We could not reach the server. Please try again in a moment.';
}

function normalizeError(error: unknown, fallbackMessage: string): Error {
  if (error instanceof Error) {
    const message = error.message.trim();
    if (
      message === 'Failed to fetch' ||
      message === 'NetworkError when attempting to fetch resource.' ||
      message === 'Load failed' ||
      message === 'The operation was aborted.' ||
      message === 'The user aborted a request.' ||
      error.name === 'AbortError' ||
      error.name === 'TypeError'
    ) {
      return new Error(getNetworkErrorMessage());
    }
    return error;
  }

  return new Error(fallbackMessage);
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  const exp = payload?.exp;
  if (typeof exp !== 'number') return false;
  // Refresh if less than 1 minute remains
  return Date.now() >= (exp - 60) * 1000;
}

function handleUnauthorized(): void {
  clearToken();
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('auth:logout'));
  const path = window.location.pathname;
  if (path.startsWith('/admin') && path !== '/admin/login') {
    window.location.replace('/admin/login');
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setToken(token: string, refreshToken?: string): void {
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem('isAuthenticated');
}

export function logout(): void {
  handleUnauthorized();
}

function shouldAttachAuth(path: string, options?: RequestInit): boolean {
  const method = (options?.method ?? 'GET').toUpperCase();

  // All write operations require admin auth in this app.
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return true;
  }

  // Admin-only GET endpoints.
  if (path.startsWith('/api/stats')) {
    return true;
  }
  if (path.startsWith('/api/uploads')) {
    return true;
  }
  if (path.startsWith('/api/contact')) {
    return true;
  }
  if (path.includes('include_unpublished=true')) {
    return true;
  }

  return false;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/refresh?refresh_token=${encodeURIComponent(refreshToken)}`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Refresh failed');
      const data = await response.json() as { access_token: string; refresh_token: string };
      setToken(data.access_token, data.refresh_token);
      return data.access_token;
    } catch {
      handleUnauthorized();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiFetch(path: string, options?: RequestInit): Promise<Response> {
  try {
    let token = getToken();
    const requiresAuth = shouldAttachAuth(path, options);

    if (requiresAuth && token && isTokenExpired(token)) {
      token = await refreshAccessToken();
    }

    const headers = new Headers(options?.headers);
    if (!headers.has('Content-Type') && options?.body && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    if (token && requiresAuth && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (requiresAuth && response.status === 401) {
      // One last try with refresh if 401
      const newToken = await refreshAccessToken();
      if (newToken) {
        const retryHeaders = new Headers(headers);
        retryHeaders.set('Authorization', `Bearer ${newToken}`);
        return await fetch(`${API_BASE}${path}`, {
          ...options,
          headers: retryHeaders,
        });
      }
      handleUnauthorized();
    }

    return response;
  } catch (error) {
    throw normalizeError(error, 'We could not complete the request. Please try again.');
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  const text = await response.text();
  if (!text) return `Request failed with status ${response.status}`;
  try {
    const parsed = JSON.parse(text) as { detail?: string };
    return parsed.detail || text;
  } catch {
    return text;
  }
}

export async function apiJson<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    const response = await apiFetch(path, options);
    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }
    return response.json() as Promise<T>;
  } catch (error) {
    throw normalizeError(error, 'We could not complete the request. Please try again.');
  }
}

export type UploadScope = 'projects' | 'blogs' | 'labs' | 'lab-steps' | 'general';

export interface UploadProgress {
  loaded: number;
  total: number;
  percent: number;
}

export interface UploadCleanupResult {
  deleted: string[];
  referenced: string[];
  invalid: string[];
}

export function uploadAdminImage(
  file: File,
  scope: UploadScope = 'general',
  onProgress?: (progress: UploadProgress) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const token = getToken();
    if (!token) {
      reject(new Error('Session expired. Please sign in again.'));
      return;
    }
    const form = new FormData();
    form.append('file', file);
    form.append('scope', scope);

    const request = new XMLHttpRequest();
    request.open('POST', `${API_BASE}/api/uploads/image`);
    request.setRequestHeader('Authorization', `Bearer ${token}`);

    request.upload.onprogress = (event) => {
      if (!onProgress || !event.lengthComputable) return;
      const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
      onProgress({ loaded: event.loaded, total: event.total, percent });
    };

    request.onerror = () => reject(new Error(getNetworkErrorMessage()));
    request.onabort = () => reject(new Error('Upload was cancelled.'));
    request.onload = () => {
      const responseText = request.responseText || '';
      if (request.status === 401) {
        handleUnauthorized();
        reject(new Error('Session expired. Please sign in again.'));
        return;
      }
      if (request.status < 200 || request.status >= 300) {
        try {
          const parsed = JSON.parse(responseText) as { detail?: string };
          reject(new Error(parsed.detail || `Request failed with status ${request.status}`));
        } catch {
          reject(new Error(responseText || `Request failed with status ${request.status}`));
        }
        return;
      }

      try {
        const parsed = JSON.parse(responseText) as { url: string };
        resolve(parsed.url);
      } catch {
        reject(new Error('Upload response was not valid JSON.'));
      }
    };

    request.send(form);
  });
}

export function uploadAdminPdf(
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const token = getToken();
    if (!token) {
      reject(new Error('Session expired. Please sign in again.'));
      return;
    }
    const form = new FormData();
    form.append('file', file);

    const request = new XMLHttpRequest();
    request.open('POST', `${API_BASE}/api/uploads/pdf`);
    request.setRequestHeader('Authorization', `Bearer ${token}`);

    request.upload.onprogress = (event) => {
      if (!onProgress || !event.lengthComputable) return;
      const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
      onProgress({ loaded: event.loaded, total: event.total, percent });
    };

    request.onerror = () => reject(new Error(getNetworkErrorMessage()));
    request.onabort = () => reject(new Error('Upload was cancelled.'));
    request.onload = () => {
      const responseText = request.responseText || '';
      if (request.status === 401) {
        handleUnauthorized();
        reject(new Error('Session expired. Please sign in again.'));
        return;
      }
      if (request.status < 200 || request.status >= 300) {
        try {
          const parsed = JSON.parse(responseText) as { detail?: string };
          reject(new Error(parsed.detail || `Request failed with status ${request.status}`));
        } catch {
          reject(new Error(responseText || `Request failed with status ${request.status}`));
        }
        return;
      }
      try {
        const parsed = JSON.parse(responseText) as { url: string };
        resolve(parsed.url);
      } catch {
        reject(new Error('Upload response was not valid JSON.'));
      }
    };

    request.send(form);
  });
}

export async function cleanupUploadedImages(urls: string[]): Promise<UploadCleanupResult> {
  if (urls.length === 0) {
    return { deleted: [], referenced: [], invalid: [] };
  }

  return apiJson<UploadCleanupResult>('/api/uploads/cleanup', {
    method: 'POST',
    body: JSON.stringify({ urls }),
  });
}


interface BackendMedia {
  id?: string;
  image_url: string;
  caption?: string | null;
  section?: ProjectMediaSection | null;
  sort_order?: number;
}

interface BackendTechnology {
  id: string;
  name: string;
  sort_order: number;
}

interface BackendProject {
  id: string;
  title: string;
  category: Project['category'];
  problem: string;
  solution?: string;
  overview?: string | null;
  goals?: string | null;
  planning?: string | null;
  solution_design?: string | null;
  implementation?: string | null;
  challenges?: string | null;
  results?: string | null;
  reflection?: string | null;
  technologies: BackendTechnology[];
  github_url?: string | null;
  demo_url?: string | null;
  image_url?: string | null;
  media?: BackendMedia[];
  featured: boolean;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
}

interface BackendLabTool {
  id: string;
  name: string;
  sort_order: number;
}

interface BackendLabStep {
  id: string;
  step_number: number;
  description: string;
}

interface BackendLabStepMedia extends BackendMedia {
  id: string;
  lab_step_id: string;
}

interface BackendLab {
  id: string;
  title: string;
  objective: string;
  tools: BackendLabTool[];
  steps: BackendLabStep[];
  media?: BackendMedia[];
  step_media?: BackendLabStepMedia[];
  commands?: string | null;
  pdf_url?: string | null;
  outcome: string;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
}

interface BackendContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  received_at: string;
}

export interface ProjectUpsertInput {
  title: string;
  category: Project['category'];
  problem: string;
  solution: string;
  lessons: string;
  hero_outcome?: string;
  quick_snapshot?: string;
  overview?: string;
  goals?: string;
  planning?: string;
  solution_design?: string;
  implementation?: string;
  challenges?: string;
  results?: string;
  reflection?: string;
  status?: string;
  duration?: string;
  start_date?: string;
  end_date?: string;
  team_size?: string;
  my_role?: string;
  top_achievements?: string;
  cta?: string;
  github_url?: string;
  demo_url?: string;
  featured: boolean;
  sort_order?: number;
  technologies: Technology[];
  media: ProjectMediaItem[];
}

export interface FetchProjectsParams {
  category?: Project['category'];
  featured?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface LabUpsertInput {
  title: string;
  objective: string;
  tools: string[];
  steps: Array<{ description: string; command_used?: string; explanation?: string }>;
  commands?: string;
  pdf_url?: string;
  outcome: string;
  results?: string;
  discussion?: string;
  conclusion?: string;
  sort_order?: number;
  media: ContentImage[];
  stepMedia: ContentImage[];
}

const PROJECT_MEDIA_SECTIONS: ProjectMediaSection[] = [
  'hero',
  'planning',
  'architecture',
  'implementation',
  'results',
  'gallery',
];


function isProjectMediaSection(section: unknown): section is ProjectMediaSection {
  return typeof section === 'string' && PROJECT_MEDIA_SECTIONS.includes(section as ProjectMediaSection);
}

function toProjectMediaItem(item: BackendMedia): ProjectMediaItem {
  const section = isProjectMediaSection(item.section) ? item.section : 'gallery';
  return {
    src: item.image_url,
    caption: item.caption ?? undefined,
    section,
  };
}

/**
 * Convert an absolute backend URL (e.g. http://localhost:8000/uploads/...)
 * to a root-relative path (/uploads/...) so the browser requests it
 * same-origin via the Vite dev proxy, bypassing X-Frame-Options restrictions.
 */
function toRelativeUrl(url: string): string {
  try {
    const { pathname } = new URL(url);
    return pathname;
  } catch {
    return url; // already relative or malformed — return as-is
  }
}

function toContentImage(item: BackendMedia): ContentImage {
  return {
    src: item.image_url,
    caption: item.caption ?? undefined,
  };
}

function toProjectMediaInput(items: ProjectMediaItem[]): BackendMedia[] {
  return items
    .filter(item => item.src && item.src.trim()) // Filter out empty image URLs
    .map((item, index) => ({
      image_url: item.src,
      caption: item.caption ?? null,
      section: item.section,
      sort_order: index,
    }));
}

function toContentMediaInput(items: ContentImage[]): BackendMedia[] {
  return items
    .filter(item => item.src && item.src.trim()) // Filter out empty image URLs
    .map((item, index) => ({
      image_url: item.src,
      caption: item.caption ?? null,
      sort_order: index,
    }));
}



function toProjectPayload(input: ProjectUpsertInput): Record<string, unknown> {
  return {
    title: input.title,
    category: input.category,
    problem: input.problem,
    solution: input.solution,
    lessons: input.lessons,
    hero_outcome: input.hero_outcome || null,
    quick_snapshot: input.quick_snapshot || null,
    overview: input.overview || null,
    goals: input.goals || null,
    planning: input.planning || null,
    solution_design: input.solution_design || null,
    implementation: input.implementation || null,
    challenges: input.challenges || null,
    results: input.results || null,
    reflection: input.reflection || null,
    status: input.status || null,
    duration: input.duration || null,
    start_date: input.start_date || null,
    end_date: input.end_date || null,
    team_size: input.team_size || null,
    my_role: input.my_role || null,
    top_achievements: input.top_achievements || null,
    cta: input.cta || null,
    github_url: input.github_url || null,
    demo_url: input.demo_url || null,
    featured: input.featured,
    sort_order: input.sort_order ?? 0,
    technologies: input.technologies.map((t) => ({ name: t.name, sort_order: t.sort_order })),
    media: toProjectMediaInput(input.media),
  };
}

function toLabPayload(input: LabUpsertInput): Record<string, unknown> {
  return {
    title: input.title,
    objective: input.objective,
    commands: input.commands || null,
    pdf_url: input.pdf_url || null,
    outcome: input.outcome,
    results: input.results || null,
    discussion: input.discussion || null,
    conclusion: input.conclusion || null,
    sort_order: input.sort_order ?? 0,
    tools: input.tools
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name, index) => ({ name, sort_order: index })),
    steps: input.steps
      .filter((step) => step.description && step.description.trim())
      .map((step, index) => ({
        step_number: index + 1,
        description: step.description.trim(),
        command_used: step.command_used?.trim() || null,
        explanation: step.explanation?.trim() || null,
      })),
    media: toContentMediaInput(input.media),
    step_media: [],
  };
}

export function mapProject(project: BackendProject): Project {
  const mappedMedia = (project.media ?? []).map(toProjectMediaItem);
  if (mappedMedia.length === 0 && project.image_url) {
    mappedMedia.push({ src: project.image_url, section: 'hero' });
  }
  const heroImage = mappedMedia.find(m => m.section === 'hero')?.src;

  return {
    id: project.id,
    title: project.title,
    category: project.category,
    problem: project.problem,
    solution: project.solution ?? '',
    lessons: (project as any).lessons ?? '',
    hero_outcome: (project as any).hero_outcome ?? undefined,
    quick_snapshot: (project as any).quick_snapshot ?? undefined,
    overview: project.overview ?? undefined,
    goals: project.goals ?? undefined,
    planning: project.planning ?? undefined,
    solution_design: project.solution_design ?? undefined,
    implementation: project.implementation ?? undefined,
    challenges: project.challenges ?? undefined,
    results: project.results ?? undefined,
    reflection: project.reflection ?? undefined,
    status: (project as any).status ?? undefined,
    duration: (project as any).duration ?? undefined,
    start_date: (project as any).start_date ?? undefined,
    end_date: (project as any).end_date ?? undefined,
    team_size: (project as any).team_size ?? undefined,
    my_role: (project as any).my_role ?? undefined,
    top_achievements: (project as any).top_achievements ?? undefined,
    cta: (project as any).cta ?? undefined,
    github_url: project.github_url ?? undefined,
    demo_url: project.demo_url ?? undefined,
    image_url: heroImage ?? project.image_url ?? (mappedMedia.length > 0 ? mappedMedia[0].src : undefined),
    media: mappedMedia,
    technologies: project.technologies?.map((tech) => ({
      id: tech.id,
      name: tech.name,
      sort_order: tech.sort_order,
    })),
    featured: project.featured,
    sort_order: project.sort_order,
    created_at: project.created_at,
    updated_at: project.updated_at,
    slug: (project as any).slug ?? undefined,
  };
}

export function mapLab(lab: BackendLab): Lab {
  const stepOrder = new Map(lab.steps.map((step, idx) => [step.id, idx]));
  const sortedStepMedia = [...(lab.step_media ?? [])].sort((a, b) => {
    const aStep = stepOrder.get(a.lab_step_id) ?? Number.MAX_SAFE_INTEGER;
    const bStep = stepOrder.get(b.lab_step_id) ?? Number.MAX_SAFE_INTEGER;
    if (aStep !== bStep) return aStep - bStep;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });

  return {
    id: lab.id,
    title: lab.title,
    objective: lab.objective,
    tools: lab.tools,
    steps: lab.steps,
    media: (lab.media ?? []).map(toContentImage),
    stepMedia: sortedStepMedia.map(toContentImage),
    commands: lab.commands ?? undefined,
    pdf_url: lab.pdf_url ? toRelativeUrl(lab.pdf_url) : undefined,
    outcome: lab.outcome,
    sort_order: lab.sort_order,
    created_at: lab.created_at,
    updated_at: lab.updated_at,
  };
}

export function mapContactMessage(message: BackendContactMessage): ContactMessage {
  return {
    id: message.id,
    name: message.name,
    email: message.email,
    subject: message.subject,
    message: message.message,
    is_read: message.is_read,
    received_at: message.received_at,
  };
}

export async function fetchProjects(params?: FetchProjectsParams): Promise<Project[]> {
  const query = new URLSearchParams();
  if (params?.category) query.set('category', params.category);
  if (typeof params?.featured === 'boolean') query.set('featured', String(params.featured));
  if (params?.search) query.set('search', params.search);
  if (typeof params?.limit === 'number') query.set('limit', String(params.limit));
  if (typeof params?.offset === 'number') query.set('offset', String(params.offset));

  const path = query.size > 0 ? `/api/projects?${query.toString()}` : '/api/projects';
  const cacheKey = `GET:${path}`;
  const cached = getCachedList<Project[]>(cacheKey);
  if (cached) return cached;
  const inFlight = getInFlightList<Project[]>(cacheKey);
  if (inFlight) return inFlight;

  return setInFlightList(
    cacheKey,
    (async () => {
      const data = await apiJson<BackendProject[]>(path);
      const mapped = data.map(mapProject);
      setCachedList(cacheKey, mapped);
      return mapped;
    })()
  );
}

export async function fetchProjectById(id: string): Promise<Project> {
  const data = await apiJson<BackendProject>(`/api/projects/${id}`);
  return mapProject(data);
}

export async function createProject(input: ProjectUpsertInput): Promise<Project> {
  const data = await apiJson<BackendProject>('/api/projects', {
    method: 'POST',
    body: JSON.stringify(toProjectPayload(input)),
  });
  clearCachedList('GET:/api/projects');
  return mapProject(data);
}

export async function updateProject(id: string, input: ProjectUpsertInput): Promise<Project> {
  const data = await apiJson<BackendProject>(`/api/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toProjectPayload(input)),
  });
  clearCachedList('GET:/api/projects');
  return mapProject(data);
}

export async function deleteProject(id: string): Promise<void> {
  await apiJson(`/api/projects/${id}`, { method: 'DELETE' });
  clearCachedList('GET:/api/projects');
}

export async function fetchLabs(): Promise<Lab[]> {
  const cacheKey = 'GET:/api/labs';
  const cached = getCachedList<Lab[]>(cacheKey);
  if (cached) return cached;
  const inFlight = getInFlightList<Lab[]>(cacheKey);
  if (inFlight) return inFlight;
  return setInFlightList(
    cacheKey,
    (async () => {
      const data = await apiJson<BackendLab[]>('/api/labs');
      const mapped = data.map(mapLab);
      setCachedList(cacheKey, mapped);
      return mapped;
    })()
  );
}

export async function fetchLabById(id: string): Promise<Lab> {
  const data = await apiJson<BackendLab>(`/api/labs/${id}`);
  return mapLab(data);
}

export async function createLab(input: LabUpsertInput): Promise<Lab> {
  const data = await apiJson<BackendLab>('/api/labs', {
    method: 'POST',
    body: JSON.stringify(toLabPayload(input)),
  });
  clearCachedList('GET:/api/labs');
  const mapped = mapLab(data);
  if (input.stepMedia.length > 0) {
    await replaceLabStepMediaByOrder(mapped.id, input.stepMedia);
    return await fetchLabById(mapped.id);
  }
  return mapped;
}

export async function updateLab(id: string, input: LabUpsertInput): Promise<Lab> {
  const data = await apiJson<BackendLab>(`/api/labs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toLabPayload(input)),
  });
  clearCachedList('GET:/api/labs');
  const mapped = mapLab(data);
  if (input.stepMedia.length > 0) {
    await replaceLabStepMediaByOrder(id, input.stepMedia);
    return await fetchLabById(id);
  }
  return mapped;
}

export async function deleteLab(id: string): Promise<void> {
  await apiJson(`/api/labs/${id}`, { method: 'DELETE' });
  clearCachedList('GET:/api/labs');
}


export async function replaceLabStepMediaByOrder(id: string, stepMedia: ContentImage[]): Promise<Lab> {
  const lab = await apiJson<BackendLab>(`/api/labs/${id}`);
  const stepMediaPayload = lab.steps.slice(0, stepMedia.length).map((step, index) => ({
    lab_step_id: step.id,
    image_url: stepMedia[index].src,
    caption: stepMedia[index].caption ?? null,
    sort_order: index,
  }));
  const data = await apiJson<BackendLab>(`/api/labs/${id}/step-media`, {
    method: 'POST',
    body: JSON.stringify({ step_media: stepMediaPayload }),
  });
  return mapLab(data);
}

export async function submitContact(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  await apiJson('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const data = await apiJson<BackendContactMessage[]>('/api/contact');
  return data.map(mapContactMessage);
}

export async function markContactMessageRead(id: string): Promise<ContactMessage> {
  const data = await apiJson<BackendContactMessage>(`/api/contact/${id}/read`, {
    method: 'PATCH',
  });
  return mapContactMessage(data);
}

export async function deleteContactMessage(id: string): Promise<void> {
  await apiJson(`/api/contact/${id}`, {
    method: 'DELETE',
  });
}

export async function loginAdmin(username: string, password: string): Promise<{ access_token: string; refresh_token: string }> {
  return apiJson<{ access_token: string; refresh_token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function requestPasswordReset(email: string): Promise<{ message: string; dev_token?: string }> {
  return apiJson<{ message: string; dev_token?: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<{ message: string }> {
  return apiJson<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, new_password: newPassword }),
  });
}

export async function fetchStats(): Promise<{ projects: number; blog_posts: number; labs: number; unread_messages: number }> {
  return apiJson('/api/stats');
}
