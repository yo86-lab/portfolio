import { Heading } from '#/components/ui/Heading'

interface SectionHeadingProps {
  id: string
  children: string
}

export function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <Heading.H2 id={id} size="xl" className="leading-tight">
      {children}
    </Heading.H2>
  )
}
