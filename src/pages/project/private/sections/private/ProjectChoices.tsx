import type { Project } from '#/content/projects'

export function ProjectChoices({ choices }: { choices: Project['choices'] }) {
  return (
    <dl className="flex flex-col border-t border-border">
      {choices.map((choice) => (
        <div
          key={choice.name}
          className="flex flex-col gap-1 border-b border-border py-4 sm:grid sm:grid-cols-[12.5rem_minmax(0,1fr)] sm:gap-6 sm:py-5"
        >
          <dt className="font-mono text-sm font-medium text-accent">
            {choice.name}
          </dt>
          <dd>{choice.reason()}</dd>
        </div>
      ))}
    </dl>
  )
}
