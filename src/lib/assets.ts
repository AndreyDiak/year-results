/** Resolve public media for local development and repository-based hosting. */
export function assetUrl(path: string): string {
  if (/^(?:https?:|data:|blob:)/.test(path)) return path;
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '');
}
