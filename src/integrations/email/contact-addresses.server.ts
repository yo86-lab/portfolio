import { site } from '#/content/site'
import { env } from '#/env'
import { defaultContactSender } from '#/integrations/email/contact-message'
import type { ContactAddresses } from '#/integrations/email/contact-message'

export function contactAddresses(): ContactAddresses {
  return {
    from: env.CONTACT_FROM ?? defaultContactSender,
    to: env.CONTACT_TO ?? site.email,
  }
}
