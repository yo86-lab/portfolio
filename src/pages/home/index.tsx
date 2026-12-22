import { Approach } from '#/pages/home/private/Approach'
import { AtAGlance } from '#/pages/home/private/at-a-glance'
import { ContactBand } from '#/pages/home/private/ContactBand'
import { FeaturedProjects } from '#/pages/home/private/FeaturedProjects'
import { HomeHero } from '#/pages/home/private/hero'
import { Method } from '#/pages/home/private/Method'
import { Container } from '#/components/ui/Container'

export function HomePage() {
  return (
    <Container>
      <HomeHero />
      <FeaturedProjects />
      <Approach />
      <Method />
      <AtAGlance />
      <ContactBand />
    </Container>
  )
}
