import { Download, FileText } from 'lucide-react'
import type { ReactNode } from 'react'

import githubBlack from '#/assets/brands/GitHub_Invertocat_Black.svg'
import githubWhite from '#/assets/brands/GitHub_Invertocat_White.svg'
import linkedinBlack from '#/assets/brands/InBug-Black.png'
import linkedinWhite from '#/assets/brands/InBug-White.png'
import { Link } from '#/components/ui/Link'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'
import { tv } from '#/utils/tv'

const iconTile = tv({
  base: 'inline-flex size-9 flex-none items-center justify-center rounded-control',
  variants: {
    tone: {
      accent: 'bg-accent/12 text-accent',
      neutral: 'bg-foreground/6',
    },
  },
})

interface BrandLogoProps {
  light: string
  dark: string
}

function BrandLogo({ light, dark }: BrandLogoProps) {
  return (
    <>
      <img
        src={light}
        alt=""
        loading="lazy"
        className="size-4.5 object-contain dark:hidden"
      />
      <img
        src={dark}
        alt=""
        loading="lazy"
        className="hidden size-4.5 object-contain dark:block"
      />
    </>
  )
}

interface RowContentProps {
  icon: ReactNode
  tone: 'accent' | 'neutral'
  label: string
  detail: string
  trailing?: ReactNode
}

function RowContent({ icon, tone, label, detail, trailing }: RowContentProps) {
  return (
    <>
      <span aria-hidden className={iconTile({ tone })}>
        {icon}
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
            icon={<BrandLogo light={linkedinBlack} dark={linkedinWhite} />}
            tone="neutral"
            label={m.contact_link_linkedin()}
            detail={linkedinHandle}
          />
        </Link>
      </li>
      <li>
        <Link href={site.github} variant="plain" className={rowClassName}>
          <RowContent
            icon={<BrandLogo light={githubBlack} dark={githubWhite} />}
            tone="neutral"
            label={m.contact_link_github()}
            detail={githubHandle}
          />
        </Link>
      </li>
      {site.resume && (
        <li>
          <Link
            href={site.resume}
            download={site.resumeFileName}
            variant="plain"
            className={rowClassName}
          >
            <RowContent
              icon={<FileText className="size-4.5" />}
              tone="accent"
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
