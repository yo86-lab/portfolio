import { ContactAside } from '#/pages/contact/private/aside'
import { ContactForm } from '#/pages/contact/private/contact-form'
import { Intro } from '#/pages/contact/private/Intro'
import { Container } from '#/components/ui/Container'

export function ContactPage() {
  return (
    <Container>
      <Intro />
      <div className="flex flex-wrap items-start gap-x-12 gap-y-6 pb-20 sm:gap-y-8 sm:pb-30">
        <ContactForm />
        <ContactAside />
      </div>
    </Container>
  )
}
