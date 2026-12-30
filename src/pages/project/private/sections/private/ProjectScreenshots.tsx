import type { Project } from '#/content/projects'

export function ProjectScreenshots({
  screenshots,
}: {
  screenshots: NonNullable<Project['screenshots']>
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 sm:gap-5">
      {screenshots.map((screenshot) => (
        <figure key={screenshot.src} className="flex flex-col gap-2.5">
          <img
            src={screenshot.src}
            alt={screenshot.alt()}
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
