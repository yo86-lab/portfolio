import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { useLocation, useRouter, useRouterState } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { ArrowLeft, LoaderCircle, RotateCw, TriangleAlert } from 'lucide-react'
import { useSyncExternalStore } from 'react'

import { ErrorDetails } from '#/components/error/private/ErrorDetails'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Container } from '#/components/ui/Container'
import { Heading } from '#/components/ui/Heading'
import { Link } from '#/components/ui/Link'
import { Text } from '#/components/ui/Text'
import { site } from '#/content/site'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'
import { m } from '#/paraglide/messages'
import { mailtoHref } from '#/utils/mailto'
import { recoverLostFocus } from '#/utils/page-title'

const subscribeToNothing = () => () => {}

const actionClassName = 'h-11 px-5 max-sm:h-12 max-sm:w-full'

function errorReportHref(path: string, reference?: string) {
  const details = [
    m.error_contact_body_page({ path }),
    reference && m.error_contact_body_reference({ reference }),
  ].filter(Boolean)

  return mailtoHref(site.email, {
    subject: m.error_contact_subject({ path }),
    body: [m.error_contact_body_intro(), '', ...details, '', ''].join('\n'),
  })
}

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const queryErrorResetBoundary = useQueryErrorResetBoundary()
  const href = useLocation({ select: (location) => location.publicHref })
  const isRetrying = useRouterState({
    select: (state) =>
      state.isLoading && state.location.href === state.resolvedLocation?.href,
  })
  const eventId = useSyncExternalStore(
    subscribeToNothing,
    () => captureErrorOnce(error),
    () => undefined,
  )

  const retry = async () => {
    queryErrorResetBoundary.reset()
    await router.invalidate()
    reset()
    requestAnimationFrame(() => recoverLostFocus(document))
  }

  return (
    <Container
      role="alert"
      className="flex flex-wrap items-center gap-x-16 gap-y-14 py-8 md:pt-16 md:pb-22"
    >
      <div className="flex min-w-0 flex-[1_1_440px] flex-col items-start gap-4 md:gap-5">
        <Badge
          tone="accent"
          value={m.error_label()}
          icon={<TriangleAlert aria-hidden className="size-3.5" />}
          className="gap-2 px-2.5 py-1 font-medium"
        />
        <Heading.H1 className="text-[2rem]/[1.1] md:text-[2.75rem]/[1.08]">
          {m.error_title()}
        </Heading.H1>
        <Text tone="muted" className="max-w-[52ch] md:text-lg">
          {m.error_description()}
        </Text>
        <div className="flex flex-wrap gap-3 pt-2 max-sm:flex-col max-sm:gap-2.5 max-sm:self-stretch">
          <Button
            onPress={retry}
            isPending={isRetrying}
            className={`${actionClassName} min-w-44 data-pending:cursor-wait data-pending:opacity-70`}
          >
            {isRetrying ? (
              <>
                <LoaderCircle
                  aria-hidden
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
                {m.error_retrying()}
              </>
            ) : (
              <>
                <RotateCw aria-hidden className="size-4" />
                {m.error_retry()}
              </>
            )}
          </Button>
          <Button to="/" variant="secondary" className={actionClassName}>
            <ArrowLeft aria-hidden className="size-4" />
            {m.error_back_home()}
          </Button>
        </div>
        <Text tone="muted" size="sm">
          {m.error_persists()}{' '}
          <Link
            href={errorReportHref(href, eventId)}
            className="text-foreground decoration-border decoration-2"
          >
            {m.error_contact()}
          </Link>
          {eventId && (
            <span className="max-md:hidden">
              {' '}
              {m.error_contact_with_reference()}
            </span>
          )}
        </Text>
      </div>
      {eventId && (
        <ErrorDetails
          href={href}
          eventId={eventId}
          isRetrying={isRetrying}
          className="max-md:hidden"
        />
      )}
    </Container>
  )
}
