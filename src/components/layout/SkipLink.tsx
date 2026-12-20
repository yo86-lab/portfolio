import { Link } from '#/components/ui/Link'
import { m } from '#/paraglide/messages'

export function SkipLink() {
  return (
    <Link
      href="#content"
      className="fixed top-3 left-3 z-50 inline-flex h-11 items-center rounded-control bg-accent px-4 font-medium text-accent-foreground no-underline not-data-focus-visible:sr-only"
    >
      {m.layout_skip_to_content()}
    </Link>
  )
}
