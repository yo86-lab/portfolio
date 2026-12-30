import { EmailCard } from '#/pages/contact/private/aside/private/EmailCard'
import { McpHint } from '#/pages/contact/private/aside/private/McpHint'
import { ProfileLinks } from '#/pages/contact/private/aside/private/ProfileLinks'
import { m } from '#/paraglide/messages'

export function ContactAside() {
  return (
    <aside
      aria-label={m.contact_aside_label()}
      className="flex min-w-0 flex-[0_1_22.5rem] flex-col gap-4 sm:gap-5"
    >
      <EmailCard />
      <ProfileLinks />
      <McpHint />
    </aside>
  )
}
