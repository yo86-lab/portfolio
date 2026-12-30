import { profile } from '#/content/profile'
import type { SpokenLanguage } from '#/content/profile'
import { m } from '#/paraglide/messages'
import { getLocale } from '#/paraglide/runtime'
import { cn } from '#/utils/cn'
import { capitalize } from '#/utils/locale'

function describeLanguage({ name, level }: SpokenLanguage) {
  return level === 'native'
    ? m.about_facts_language_native({ name: name() })
    : `${name()} ${level}`
}

function describeLanguages() {
  return capitalize(
    profile.languages.map(describeLanguage).join(', '),
    getLocale(),
  )
}

const facts = [
  {
    label: m.about_facts_location_label,
    value: profile.location,
    className: '',
  },
  {
    label: m.about_facts_today_label,
    value: profile.today,
    className: 'border-l',
  },
  {
    label: m.about_facts_languages_label,
    value: describeLanguages,
    className: 'col-span-2 border-t sm:col-span-1 sm:border-t-0 sm:border-l',
  },
]

export function Facts() {
  return (
    <dl
      aria-label={m.about_facts_label()}
      className="mb-16 grid grid-cols-2 rounded-card border border-border bg-surface sm:mb-28 sm:grid-cols-3"
    >
      {facts.map(({ label, value, className }) => (
        <div
          key={label()}
          className={cn(
            'flex flex-col gap-0.5 border-border p-4 sm:gap-1 sm:px-6 sm:py-5',
            className,
          )}
        >
          <dt className="font-mono text-xs text-muted-foreground">{label()}</dt>
          <dd className="text-[15px] font-medium sm:text-base">{value()}</dd>
        </div>
      ))}
    </dl>
  )
}
