import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Header,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger,
  Popover,
  Separator,
  composeRenderProps,
} from 'react-aria-components'
import type {
  MenuItemProps as AriaMenuItemProps,
  MenuProps as AriaMenuProps,
  MenuSectionProps as AriaMenuSectionProps,
  PopoverProps,
} from 'react-aria-components'

import { cn } from '#/utils/cn'
import { tv } from '#/utils/tv'

export const menuPopoverStyles = tv({
  base: 'min-w-44 overflow-auto rounded-card border border-border bg-surface p-1 shadow-lg outline-none data-entering:animate-fade-in data-exiting:invisible motion-reduce:data-entering:animate-none',
})

export const menuItemStyles = tv({
  base: 'group flex cursor-pointer items-center gap-2.5 rounded-control px-2 py-1.5 text-sm text-foreground outline-0 outline-accent data-disabled:cursor-not-allowed data-disabled:opacity-50 data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focused:bg-foreground/5 data-pressed:bg-foreground/10',
})

export interface MenuProps<T>
  extends AriaMenuProps<T>, Pick<PopoverProps, 'placement' | 'offset'> {}

function MenuRoot<T extends object>({
  placement,
  offset = 8,
  className,
  ...props
}: MenuProps<T>) {
  return (
    <Popover
      placement={placement}
      offset={offset}
      className={menuPopoverStyles()}
    >
      <AriaMenu
        {...props}
        className={composeRenderProps(className, (resolvedClassName) =>
          cn('outline-none', resolvedClassName),
        )}
      />
    </Popover>
  )
}

export interface MenuSectionProps<T> extends Omit<
  AriaMenuSectionProps<T>,
  'children'
> {
  title: string
  children: ReactNode
}

function MenuSection<T extends object>({
  title,
  children,
  ...props
}: MenuSectionProps<T>) {
  return (
    <AriaMenuSection {...props}>
      <Header className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
        {title}
      </Header>
      {children}
    </AriaMenuSection>
  )
}

export interface MenuItemProps<T> extends Omit<
  AriaMenuItemProps<T>,
  'children' | 'textValue'
> {
  textValue: string
  children: ReactNode
}

function MenuItem<T extends object>({
  children,
  className,
  ...props
}: MenuItemProps<T>) {
  return (
    <AriaMenuItem
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        menuItemStyles({ className: resolvedClassName }),
      )}
    >
      {({ selectionMode }) => (
        <>
          {children}
          {selectionMode !== 'none' && (
            <Check
              aria-hidden
              className="invisible ml-auto size-4 text-accent group-data-selected:visible"
            />
          )}
        </>
      )}
    </AriaMenuItem>
  )
}

function MenuSeparator() {
  return <Separator className="m-1 h-px border-none bg-border" />
}

export const Menu = Object.assign(MenuRoot, {
  Trigger: MenuTrigger,
  Section: MenuSection,
  Item: MenuItem,
  Separator: MenuSeparator,
})
