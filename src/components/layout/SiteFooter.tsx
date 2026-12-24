import { Container } from '#/components/ui/Container'
import { Link } from '#/components/ui/Link'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'

const footerLinkClassName = 'inline-flex min-h-11 items-center'

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <Container className="flex flex-col-reverse gap-x-8 gap-y-1 py-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:py-6">
        <p>
          {m.layout_footer_copyright({
            // oxlint-disable-next-line react/purity
            year: new Date().getFullYear(),
            owner: site.owner,
          })}
        </p>
        <p className="font-mono">
          {m.layout_footer_powered_by()} · {m.layout_footer_mcp()}{' '}
          <code className="text-accent">/mcp</code>
        </p>
        <nav aria-label={m.layout_footer_links_label()}>
          <ul className="flex gap-5">
            <li>
              <Link
                href={site.github}
                variant="subtle"
                className={footerLinkClassName}
              >
                {m.layout_footer_github()}
              </Link>
            </li>
            <li>
              <Link
                href={site.linkedin}
                variant="subtle"
                className={footerLinkClassName}
              >
                {m.layout_footer_linkedin()}
              </Link>
            </li>
            <li>
              <Link
                href={`mailto:${site.email}`}
                variant="subtle"
                className={footerLinkClassName}
              >
                {m.layout_footer_email()}
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </footer>
  )
}
