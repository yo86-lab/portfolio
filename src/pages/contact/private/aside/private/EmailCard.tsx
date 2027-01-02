import { Mail } from 'lucide-react'

import { CopyButton } from '#/components/shared/CopyButton'
import { Button } from '#/components/ui/Button'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'
import { mailtoHref } from '#/utils/mailto'

const actionClassName =
  'h-11 flex-1 gap-2 border-code-border px-3 font-sans text-sm font-normal text-code-foreground outline-code-prompt data-hovered:bg-code-foreground/8 data-pressed:bg-code-foreground/12 sm:h-10'

export function EmailCard() {
  return (
    <div className="flex flex-col gap-3.5 rounded-card border border-code-border bg-code p-4 font-mono text-code-foreground shadow-[0_24px_48px_-28px_--alpha(var(--color-foreground)/35%)] sm:p-4.5">
      <p className="m-0 text-[15px] wrap-anywhere sm:text-base">
        <span aria-hidden className="text-code-prompt">
          ${' '}
        </span>
        {site.email}
      </p>
      <div className="flex gap-2">
        <CopyButton
          text={site.email}
          labels={{
            copy: m.contact_email_copy(),
            copied: m.contact_email_copied(),
            copyLabel: m.contact_email_copy_label(),
            copiedLabel: m.contact_email_copied_label(),
          }}
          className={actionClassName}
          iconClassName="size-3.5"
        />
        <Button
          href={mailtoHref(site.email)}
          variant="ghost"
          aria-label={m.contact_email_open_label()}
          className={actionClassName}
        >
          <Mail aria-hidden className="size-3.5" />
          {m.contact_email_open()}
        </Button>
      </div>
    </div>
  )
}
