import { createFileRoute } from '@tanstack/react-router'
import { getRouterInstance } from '@tanstack/react-start'

import { dynamicPagePaths } from '#/content/seo'
import { rootFileResponse } from '#/utils/root-file'
import { expandedPagePaths } from '#/utils/routes'
import { serverUrl } from '#/utils/site-url.server'
import { sitemapXml } from '#/utils/sitemap'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async ({ request }): Promise<Response> => {
        const { routesByPath } = await getRouterInstance()
        const paths = expandedPagePaths(
          Object.values(routesByPath),
          dynamicPagePaths(),
        )

        return rootFileResponse(request, {
          path: '/sitemap.xml',
          contentType: 'application/xml',
          body: sitemapXml(paths, serverUrl('/')),
        })
      },
    },
  },
})
