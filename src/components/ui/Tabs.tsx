import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  composeRenderProps,
} from 'react-aria-components'
import type {
  TabListProps as AriaTabListProps,
  TabPanelProps as AriaTabPanelProps,
  TabProps as AriaTabProps,
  TabsProps as AriaTabsProps,
} from 'react-aria-components'

import { cn } from '#/utils/cn'
import { tv } from '#/utils/tv'

export const tabStyles = tv({
  base: 'inline-flex min-h-9 cursor-pointer items-center rounded-sm border-b-2 border-transparent px-2.5 text-xs whitespace-nowrap outline-accent transition-colors data-focus-visible:outline-2 data-focus-visible:-outline-offset-2',
  variants: {
    tone: {
      default:
        'text-muted-foreground data-hovered:text-foreground data-selected:border-accent data-selected:text-foreground',
      code: 'text-code-muted-foreground data-hovered:text-code-foreground data-selected:border-code-prompt data-selected:text-code-foreground',
    },
  },
  defaultVariants: {
    tone: 'default',
  },
})

export function Tabs(props: AriaTabsProps) {
  return <AriaTabs {...props} />
}

export function TabList<T extends object>({
  className,
  ...props
}: AriaTabListProps<T>) {
  return (
    <AriaTabList
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        cn('flex items-center gap-1', resolvedClassName),
      )}
    />
  )
}

interface TabProps extends AriaTabProps {
  tone?: 'default' | 'code'
}

export function Tab({ tone, className, ...props }: TabProps) {
  return (
    <AriaTab
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        tabStyles({ tone, className: resolvedClassName }),
      )}
    />
  )
}

export function TabPanel({ className, ...props }: AriaTabPanelProps) {
  return (
    <AriaTabPanel
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        cn('outline-accent data-focus-visible:outline-2', resolvedClassName),
      )}
    />
  )
}
