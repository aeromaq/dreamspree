/* Addresses that are never pages on this site: what vulnerability scanners probe for
   (/.env, /.git/config, /wp-admin, /phpmyadmin, *.php…). Used by src/proxy.ts. */

/** Paths under /api that this site answers; anything else under /api is a probe. */
const OWN_API = new Set(['forms', 'revalidate']);

/** First parts of an address that only scanners ask for (software this site does not run). */
const PROBES = new Set([
  'wp-admin', 'wp-content', 'wp-includes', 'wp-json', 'wordpress', 'wp',
  'phpmyadmin', 'pma', 'myadmin', 'mysql', 'adminer', 'cgi-bin', 'server-status', 'server-info',
  'vendor', 'actuator', '_profiler', 'telescope', 'autodiscover', 'owa', 'ecp', 'hnap1', 'boaform',
  'geoserver', 'solr', 'jenkins', 'xmlrpc',
]);

/** File types this site's pages never have (.html still reaches the normal "not found" page). */
const PAGE_EXTENSIONS = new Set(['html', 'htm']);

export function isProbe(pathname: string): boolean {
  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return true; // malformed escapes
  }
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return false;
  const first = parts[0].toLowerCase();
  if (first === 'api') return !OWN_API.has((parts[1] || '').toLowerCase());
  if (PROBES.has(first)) return true;
  // Hidden files and folders (.env, .git, .aws…)
  if (parts.some(p => p.startsWith('.'))) return true;
  const ext = /\.([a-z0-9]+)$/i.exec(parts[parts.length - 1]);
  return Boolean(ext && !PAGE_EXTENSIONS.has(ext[1].toLowerCase()));
}
