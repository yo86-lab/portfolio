import { useLocation, useRouter } from '@tanstack/react-router'
import { ArrowLeft, Check, X } from 'lucide-react'

import { Button } from '#/components/ui/Button'
import { Card } from '#/components/ui/Card'
import { Container } from '#/components/ui/Container'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'
import { pagePaths } from '#/utils/routes'

export function NotFound() {
  const { pathname } = useLocation()
  const { routesByPath } = useRouter()
  const routes = pagePaths(Object.values(routesByPath))

  return (
    <main className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-160 bg-grid-fade"
      />
      <Container className="flex flex-wrap items-center gap-x-16 gap-y-14 py-16 sm:py-24">
        <div className="flex min-w-0 flex-[1_1_28rem] flex-col items-start gap-5">
          <span
            aria-hidden
            className="font-mono text-8xl leading-none font-semibold tracking-tighter text-accent sm:text-9xl"
          >
            404
          </span>
          <Heading.H1 size="display" className="leading-tight">
            {m.error_not_found_title()}
          </Heading.H1>
          <Text tone="muted" size="lg" className="max-w-[52ch]">
            {m.error_not_found_description()}
          </Text>
          <Button to="/" className="mt-2 h-11 px-5">
            <ArrowLeft aria-hidden className="size-4" />
            {m.error_not_found_home()}
          </Button>
        </div>

        <Card className="min-w-0 flex-[1_1_24rem] overflow-hidden p-0 shadow-xl shadow-foreground/5 sm:max-w-md">
          <h2
            id="not-found-routes"
            className="border-b border-border px-5 py-3.5 font-mono text-sm font-normal tracking-normal text-muted-foreground"
          >
            <span aria-hidden>// </span>
            {m.error_not_found_routes()}
          </h2>
          <ul
            aria-labelledby="not-found-routes"
            className="flex flex-col p-1.5"
          >
            {routes.map((path) => (
              <li
                key={path}
                className="flex items-center gap-3 px-3 py-2.5 text-muted-foreground"
              >
                <Check aria-hidden className="size-4 flex-none" />
                <code className="font-mono text-sm wrap-anywhere">{path}</code>
              </li>
            ))}
            <li className="flex items-center gap-3 rounded-lg bg-accent/10 px-3 py-2.5">
              <X aria-hidden className="size-4 flex-none text-accent" />
              <code className="font-mono text-sm font-medium wrap-anywhere">
                {pathname}
              </code>
              <span className="ml-auto text-sm whitespace-nowrap text-accent">
                {m.error_not_found_no_match()}
              </span>
            </li>
          </ul>
        </Card>
      </Container>
    </main>
  )
}
