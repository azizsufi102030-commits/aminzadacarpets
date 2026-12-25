/**
 * Pure hostname guard for blocking pages.dev deployments cleanly.
 * Exact domain match only (pages.dev or *.pages.dev) with optional :port or trailing dot.
 */
export function normalizeHostname(rawHost: string): string {
  if (!rawHost) return '';
  // Support comma-separated X-Forwarded-Host values by reading the first host
  const first = rawHost.split(',')[0].trim().toLowerCase();
  // Strip IPv4/domain port suffix without breaking bracketed IPv6
  const withoutPort = first.startsWith('[') ? first : first.replace(/:\d+$/, '');
  return withoutPort.replace(/\.+$/, '');
}

export function isPagesDevHost(rawHost: string): boolean {
  const host = normalizeHostname(rawHost);
  if (!host) return false;
  return host === 'pages.dev' || host.endsWith('.pages.dev');
}
