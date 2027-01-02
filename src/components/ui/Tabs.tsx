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
  base: 'inline-flex min-h-9 cursor-pointer items-center border-b-2 border-transparent px-2.5 text-xs whitespace-nowrap outline-accent transition-colors data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 forced-colors:not-data-selected:border-[Canvas]',
  variants: {
    tone: {
      default:
        'text-muted-foreground data-hovered:text-foreground data-selected:border-accent data-selected:text-foreground',
      code: 'text-code-muted-foreground outline-code-prompt data-hovered:text-code-foreground data-selected:border-code-prompt data-selected:text-code-foreground',
    },
  },
  defaultVariants: {
    tone: 'default',
  },
})

function Root(props: AriaTabsProps) {
  return <AriaTabs {...props} />
}

function List<T extends object>({ className, ...props }: AriaTabListProps<T>) {
  return (
    <AriaTabList
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        cn('flex flex-wrap items-center gap-1', resolvedClassName),
      )}
    />
  )
}

interface ItemProps extends AriaTabProps {
  tone?: 'default' | 'code'
}

function Item({ tone, className, ...props }: ItemProps) {
  return (
    <AriaTab
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        tabStyles({ tone, className: resolvedClassName }),
      )}
    />
  )
}

function Panel({ className, ...props }: AriaTabPanelProps) {
  return (
    <AriaTabPanel
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        cn('outline-accent data-focus-visible:outline-2', resolvedClassName),
      )}
    />
  )
}

export const Tab = { Root, List, Item, Panel }
