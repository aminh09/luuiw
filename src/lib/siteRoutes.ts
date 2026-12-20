export function siteHref(path = ''): string {
  const base = import.meta.env.DEV ? '/' : document.querySelector<HTMLMetaElement>('meta[name="luuiw-base"]')?.content ?? '/'
  const root = new URL(base, document.baseURI)
  const destination = new URL(path.replace(/^\//, ''), root)
  return destination.pathname + destination.search + destination.hash
}

export function getSiteRoute(): string {
  if (window.location.hash) return window.location.hash
  const root = siteHref()
  const path = window.location.pathname
  const relative = path.startsWith(root) ? path.slice(root.length) : ''
  const slug = relative.replace(/(?:\/index\.html|\/|\.html)$/, '')
  return slug && slug !== 'index' ? '#/' + slug : ''
}
