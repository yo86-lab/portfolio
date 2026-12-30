import { Facts } from '#/pages/about/private/Facts'
import { Faq } from '#/pages/about/private/Faq'
import { Intro } from '#/pages/about/private/Intro'
import { OffScreen } from '#/pages/about/private/OffScreen'
import { Path } from '#/pages/about/private/Path'
import { Skills } from '#/pages/about/private/Skills'
import { ContactBand } from '#/components/shared/ContactBand'
import { Container } from '#/components/ui/Container'
import { m } from '#/paraglide/messages'

export function AboutPage() {
  return (
    <Container>
      <Intro />
      <Facts />
      <Skills />
      <Path />
      <OffScreen />
      <Faq />
      <ContactBand
        title={m.about_contact_title()}
        description={m.about_contact_description()}
        secondary="linkedin"
      />
    </Container>
  )
}
