export function sanitizeCallbackUrl(callbackUrl?: string | null): string | null {
  if (!callbackUrl) return null;
  if (!callbackUrl.startsWith('/') || callbackUrl.startsWith('//')) return null;
  if (callbackUrl === '/login' || callbackUrl.startsWith('/login?')) return null;
  return callbackUrl;
}

export function buildLoginUrlWithCallback(callbackUrl?: string | null): string {
  const safeCallback = sanitizeCallbackUrl(callbackUrl);
  if (!safeCallback) return '/login';
  return `/login?callbackUrl=${encodeURIComponent(safeCallback)}`;
}

export function getCallbackUrlFromSearch(search: string): string | null {
  const params = new URLSearchParams(search);
  return sanitizeCallbackUrl(params.get('callbackUrl'));
}
