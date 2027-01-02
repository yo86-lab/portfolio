import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import { FocusOnNavigation } from '#/components/layout/FocusOnNavigation'
import { SiteFooter } from '#/components/layout/SiteFooter'
import { SiteHeader } from '#/components/layout/SiteHeader'
import { SkipLink } from '#/components/layout/SkipLink'
import { site } from '#/content/site'
import { env } from '#/env'
import {
  readSentryConfig,
  sentryConfigAttributes,
} from '#/integrations/sentry/browser-config'

import { getLocale } from '#/paraglide/runtime'
import { notFoundHead } from '#/utils/page-head'
import { defaultSiteUrl } from '#/utils/site-url'
import { serverUrl } from '#/utils/site-url.server'
import {
  parseTheme,
  readThemeCookie,
  themeAttribute,
  themeCookieName,
} from '#/utils/theme'

import appCss from '../styles.css?url'

import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

const getTheme = createIsomorphicFn()
  .server(() => parseTheme(getCookie(themeCookieName)))
  .client(() => readThemeCookie(document.cookie))

const getSiteUrl = createIsomorphicFn()
  .server(() => serverUrl('/'))
  .client(() => document.documentElement.dataset.siteUrl ?? defaultSiteUrl)

const getSentryConfig = createIsomorphicFn()
  .server(() => ({
    dsn: env.VITE_SENTRY_DSN,
    environment: env.VITE_SENTRY_ENVIRONMENT,
  }))
  .client(() => readSentryConfig(document.documentElement.dataset))

export const Route = createRootRouteWithContext<MyRouterContext>()({
  beforeLoad: async () => {
    // Other redirect strategies are possible; see
    // https://github.com/TanStack/router/tree/main/examples/react/i18n-paraglide#offline-redirect
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', getLocale())
    }

    return {
      theme: getTheme(),
      siteUrl: getSiteUrl(),
      sentry: getSentryConfig(),
    }
  },

  loader: () => ({ year: new Date().getFullYear() }),

  head: ({ match }) => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: site.owner,
      },
      ...(match._notFound ? notFoundHead().meta : []),
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { theme, siteUrl, sentry } = Route.useRouteContext()
  const { year } = Route.useLoaderData()

  return (
    <html
      lang={getLocale()}
      data-theme={themeAttribute(theme)}
      data-site-url={siteUrl}
      {...sentryConfigAttributes(sentry)}
    >
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="relative isolate flex min-h-dvh flex-col">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-160 bg-grid-fade"
          />
          <FocusOnNavigation />
          <SkipLink />
          <SiteHeader />
          <main id="content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter year={year} />
        </div>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
