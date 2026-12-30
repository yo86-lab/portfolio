import { BriefcaseBusiness, Download, FileText, FolderGit2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Link } from '#/components/ui/Link'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'

interface RowContentProps {
  icon: LucideIcon
  label: string
  detail: string
  trailing?: ReactNode
}

function RowContent({ icon: Icon, label, detail, trailing }: RowContentProps) {
  return (
    <>
      <span
        aria-hidden
        className="inline-flex size-9 flex-none items-center justify-center rounded-control bg-accent/12 text-accent"
      >
        <Icon className="size-4.5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium text-foreground">{label}</span>
        <span className="font-mono text-[13px] text-muted-foreground">
          {detail}
        </span>
      </span>
      {trailing}
    </>
  )
}

const rowClassName =
  'flex min-h-16 items-center gap-3.5 rounded-none px-4 text-muted-foreground data-hovered:bg-foreground/4 data-focus-visible:-outline-offset-2 sm:px-4.5'

const githubHandle = `@${new URL(site.github).pathname.slice(1)}`
const linkedinHandle = new URL(site.linkedin).pathname.replace(/\/$/, '')

export function ProfileLinks() {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border overflow-hidden rounded-card border border-border bg-surface p-0">
      <li>
        <Link href={site.linkedin} variant="plain" className={rowClassName}>
          <RowContent
            icon={BriefcaseBusiness}
            label={m.contact_link_linkedin()}
            detail={linkedinHandle}
          />
        </Link>
      </li>
      <li>
        <Link href={site.github} variant="plain" className={rowClassName}>
          <RowContent
            icon={FolderGit2}
            label={m.contact_link_github()}
            detail={githubHandle}
          />
        </Link>
      </li>
      {site.resume && (
        <li>
          <Link
            href={site.resume}
            download
            variant="plain"
            className={rowClassName}
          >
            <RowContent
              icon={FileText}
              label={m.contact_link_resume()}
              detail={m.contact_link_resume_meta({
                size: site.resumeSizeKb ?? 0,
              })}
              trailing={<Download aria-hidden className="size-4" />}
            />
          </Link>
        </li>
      )}
    </ul>
  )
}
