import { createFileRoute } from '@tanstack/react-router'
import { Container } from '#/components/ui/Container'
import { Heading } from '#/components/ui/Heading'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <Container className="py-14">
      <Heading.H1>Portfolio</Heading.H1>
    </Container>
  )
}
