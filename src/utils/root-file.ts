import type { SitePath } from '#/utils/site-url'

interface RootFile {
  path: SitePath
  contentType: string
  body: string
}

export function rootFileResponse(
  request: Request,
  { path, contentType, body }: RootFile,
) {
  if (new URL(request.url).pathname !== path) {
    return new Response(null, { status: 301, headers: { Location: path } })
  }

  return new Response(body, {
    headers: { 'Content-Type': `${contentType}; charset=utf-8` },
  })
}
