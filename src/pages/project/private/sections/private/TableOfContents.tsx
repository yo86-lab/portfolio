import { useEffect, useState } from 'react'

import type { PageSection } from '#/pages/project/private/sections'
import { Link } from '#/components/ui/Link'
import { m } from '#/paraglide/messages'

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  const key = ids.join(' ')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '0px 0px -70% 0px' },
    )

    for (const id of key.split(' ')) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }

    return () => {
      observer.disconnect()
    }
  }, [key])

  return [active, setActive] as const
}

export function TableOfContents({ sections }: { sections: PageSection[] }) {
  const [active, setActive] = useActiveSection(
    sections.map((section) => section.id),
  )

  return (
    <nav
      aria-labelledby="toc-title"
      className="flex flex-[0_0_12.5rem] flex-col gap-3 max-lg:hidden lg:sticky lg:top-6"
    >
      <span
        id="toc-title"
        className="font-mono text-[13px] text-muted-foreground"
      >
        <span aria-hidden>{'// '}</span>
        {m.project_page_toc()}
      </span>
      <ol className="flex flex-col border-l border-border">
        {sections.map((section) => (
          <li key={section.id} className="flex">
            <Link
              href={`#${section.id}`}
              variant="subtle"
              aria-current={section.id === active ? 'location' : undefined}
              onPress={() => {
                setActive(section.id)
              }}
              className="-ml-px flex min-h-10 items-center rounded-none border-l-2 border-transparent pl-4 text-[15px] aria-[current]:border-accent aria-[current]:font-medium aria-[current]:text-foreground forced-colors:not-aria-[current]:border-[Canvas]"
            >
              {section.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
