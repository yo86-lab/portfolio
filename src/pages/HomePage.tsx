import { Approach } from '#/components/home/Approach'
import { AtAGlance } from '#/components/home/AtAGlance'
import { ContactBand } from '#/components/home/ContactBand'
import { FeaturedProjects } from '#/components/home/FeaturedProjects'
import { HomeHero } from '#/components/home/HomeHero'
import { Method } from '#/components/home/Method'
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
