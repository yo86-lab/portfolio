import { CoverImage } from '#/components/shared/CoverImage'
import type { Project } from '#/content/projects'

const imageSlots = [
  { minWidth: '51.5rem', width: '23.125rem', ratio: 4 / 3 },
  { minWidth: '40rem', width: 'calc(50vw - 2.625rem)', ratio: 4 / 3 },
  { width: 'calc(100vw - 3rem)', ratio: 4 / 3 },
]

export function ProjectScreenshots({
  screenshots,
}: {
  screenshots: NonNullable<Project['screenshots']>
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 sm:gap-5">
      {screenshots.map((screenshot) => (
        <figure key={screenshot.src} className="flex flex-col gap-2.5">
          <CoverImage
            src={screenshot.src}
            alt={screenshot.alt()}
            slots={imageSlots}
            loading="lazy"
            className="aspect-4/3 w-full rounded-card border border-border bg-foreground/4 object-cover object-top-left"
          />
          <figcaption className="text-sm text-muted-foreground">
            {screenshot.caption()}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
