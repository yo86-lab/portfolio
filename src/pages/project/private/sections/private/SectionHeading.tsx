import { Heading } from '#/components/ui/Heading'

interface SectionHeadingProps {
  id: string
  label: string
  title: string
}

export function SectionHeading({ id, label, title }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span aria-hidden className="font-mono text-[13px] text-muted-foreground">
        {`// ${label.toLocaleLowerCase()}`}
      </span>
      <Heading.H2
        id={`${id}-title`}
        className="text-[26px] leading-tight tracking-heading sm:text-[32px]"
      >
        {title}
      </Heading.H2>
    </div>
  )
}
