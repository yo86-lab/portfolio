import type { LinkProps } from '@tanstack/react-router'

import { Link } from '#/components/ui/Link'
import { m } from '#/paraglide/messages'

export interface NavItem {
  to: NonNullable<LinkProps['to']>
  label: () => string
}

interface MainNavProps {
  items: NavItem[]
}

export function MainNav({ items }: MainNavProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <nav aria-label={m.layout_main_nav_label()} className="hidden md:block">
      <ul className="flex items-center gap-7 text-sm">
        {items.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              variant="subtle"
              className="inline-flex min-h-11 items-center data-current:font-medium data-current:underline data-current:decoration-accent data-current:decoration-2 data-current:underline-offset-8"
            >
              {item.label()}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
