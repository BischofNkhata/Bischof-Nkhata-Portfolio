const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isValidSlug(value: string): boolean {
  return SLUG_PATTERN.test(value);
}

export function normalizeReadTime(value: string): string {
  const firstNumberMatch = value.match(/\d+/);
  if (!firstNumberMatch) {
    return '';
  }

  const minutes = Number.parseInt(firstNumberMatch[0], 10);
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return '';
  }

  return `${minutes} min read`;
}

export function validateRequiredText(label: string, value: string): string | null {
  if (!value.trim()) {
    return `${label} is required.`;
  }
  return null;
}

