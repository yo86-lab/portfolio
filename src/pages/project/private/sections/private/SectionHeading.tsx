import { Heading } from '#/components/ui/Heading'

interface SectionHeadingProps {
  id: string
  title: string
}

export function SectionHeading({ id, title }: SectionHeadingProps) {
  return (
    <Heading.H2
      id={`${id}-title`}
      className="text-[26px] leading-tight tracking-heading sm:text-[32px]"
    >
      {title}
    </Heading.H2>
  )
}
