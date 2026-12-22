import { Container } from '#/components/ui/Container'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'

export function AboutPage() {
  return (
    <Container className="flex flex-col items-start gap-4 py-16 sm:py-24">
      <Heading.H1 size="display" className="leading-tight">
        {m.placeholder_about_title()}
      </Heading.H1>
      <Text tone="muted" size="lg">
        {m.placeholder_description()}
      </Text>
    </Container>
  )
}
