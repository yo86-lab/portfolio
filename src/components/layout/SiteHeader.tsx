import { MainNav } from '#/components/layout/private/MainNav'
import type { NavItem } from '#/components/layout/private/MainNav'
import { MobileNav } from '#/components/layout/private/MobileNav'
import { SettingsMenu } from '#/components/layout/private/settings/SettingsMenu'
import { Container } from '#/components/ui/Container'
import { Link } from '#/components/ui/Link'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'

const navItems: NavItem[] = [
  { to: '/projects', label: m.layout_nav_projects },
  { to: '/about', label: m.layout_nav_about },
  { to: '/contact', label: m.layout_nav_contact },
]

export function SiteHeader() {
  return (
    <header>
      <Container className="flex items-center justify-between gap-8 py-4 md:py-5">
        <Link
          to="/"
          variant="subtle"
          className="inline-flex min-h-11 items-center font-semibold text-foreground"
        >
          {site.owner}
        </Link>
        <MainNav items={navItems} />
        <div className="flex items-center gap-2">
          <SettingsMenu />
          <MobileNav items={navItems} />
        </div>
      </Container>
    </header>
  )
}
