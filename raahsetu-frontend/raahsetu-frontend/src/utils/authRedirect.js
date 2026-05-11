/** Resolves post-login path from React Router `location.state` (from ProtectedRoute or manual navigate). */
export function getPostAuthRedirectPath(locationState) {
  if (!locationState?.from) return '/'
  const f = locationState.from
  if (typeof f === 'string') return f
  if (f?.pathname) return `${f.pathname}${f.search || ''}${f.hash || ''}`
  return '/'
}
