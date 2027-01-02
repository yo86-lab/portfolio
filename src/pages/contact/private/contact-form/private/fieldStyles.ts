import { tv } from '#/utils/tv'

export const fieldStyles = tv({
  slots: {
    root: 'flex min-w-0 flex-col gap-2',
    label: 'text-sm font-medium text-foreground',
    control:
      'w-full rounded-control border border-field bg-background px-3.5 text-base text-foreground outline-accent placeholder:text-muted-foreground data-focus-visible:outline-2 data-focus-visible:outline-offset-1 data-invalid:border-danger',
    error: 'flex items-start gap-1.5 text-sm text-danger',
  },
})
