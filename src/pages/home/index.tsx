import { Approach } from '#/pages/home/private/Approach'
import { AtAGlance } from '#/pages/home/private/at-a-glance'
import { FeaturedProjects } from '#/pages/home/private/FeaturedProjects'
import { HomeHero } from '#/pages/home/private/hero'
import { Method } from '#/pages/home/private/Method'
import { ContactBand } from '#/components/shared/ContactBand'
import { Container } from '#/components/ui/Container'
import { m } from '#/paraglide/messages'

export function HomePage() {
  return (
    <Container>
      <HomeHero />
      <FeaturedProjects />
      <Approach />
      <Method />
      <AtAGlance />
      <ContactBand
        title={m.home_contact_title()}
        description={m.home_contact_description()}
        secondary="email"
      />
    </Container>
  )
}
