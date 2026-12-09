export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const origin = String(config.public.siteUrl || '').replace(/\/$/, '') || getRequestURL(event).origin

  const isi = [
    'User-agent: *',
    'Allow: /',
    '',
    '# Panel admin dan API internal tidak untuk diindeks.',
    'Disallow: /admin',
    'Disallow: /login',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n')

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return isi
})
