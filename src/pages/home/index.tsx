import { Approach } from '#/pages/home/private/Approach'
import { AtAGlance } from '#/pages/home/private/AtAGlance'
import { ContactBand } from '#/pages/home/private/ContactBand'
import { FeaturedProjects } from '#/pages/home/private/FeaturedProjects'
import { HomeHero } from '#/pages/home/private/HomeHero'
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
