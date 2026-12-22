/* Route chunk prefetching — page changes must feel instant.
   No loader/spinner/skeleton anywhere: chunks are fetched ahead of
   the click (hover / focus / touchstart + idle prefetch), and the
   Suspense fallback is invisible. */
export const importers = {
  departments: () => import('./pages/Departments'),
  doctors: () => import('./pages/Doctors'),
  booking: () => import('./pages/Booking'),
  portal: () => import('./pages/Portal'),
  admin: () => import('./pages/Admin'),
  video: () => import('./pages/VideoRoom'),
  misc: () => import('./pages/Misc'),
};
const done = new Set();
export function prefetch(key) {
  if (!importers[key] || done.has(key)) return;
  done.add(key);
  importers[key]().catch(() => done.delete(key));
}
export function prefetchFor(path) {
  if (!path) return;
  const p = path.split(/[?#]/)[0];
  if (p.startsWith('/departments')) prefetch('departments');
  else if (p.startsWith('/doctors')) prefetch('doctors');
  else if (p.startsWith('/book')) prefetch('booking');
  else if (p.startsWith('/portal')) prefetch('portal');
  else if (p.startsWith('/admin')) prefetch('admin');
  else if (p.startsWith('/video')) prefetch('video');
  else if (['/about', '/lab-packages', '/emergency', '/news', '/contact'].some(r => p.startsWith(r))) prefetch('misc');
}
/* Warm every route chunk during idle time after first paint, staggered
   so it never competes with the hero image or first interaction. */
export function idlePrefetchAll() {
  const keys = ['departments', 'doctors', 'misc', 'booking', 'portal', 'admin', 'video'];
  keys.forEach((key, i) => {
    const run = () => prefetch(key);
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 2500 + i * 700 });
    else setTimeout(run, 900 + i * 450);
  });
}
