import { createFileRoute } from '@tanstack/react-router'

import { robotsTxt } from '#/utils/robots'
import { rootFileResponse } from '#/utils/root-file'
import { serverUrl } from '#/utils/site-url.server'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: ({ request }) =>
        rootFileResponse(request, {
          path: '/robots.txt',
          contentType: 'text/plain',
          body: robotsTxt(serverUrl('/')),
        }),
    },
  },
})
