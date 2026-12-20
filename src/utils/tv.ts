import { createTV } from 'tailwind-variants/config'
import type { TWMergeConfig } from 'tailwind-variants/config'

export const twMergeConfig = {
  extend: {
    theme: {
      radius: ['control', 'card'],
      tracking: ['heading'],
    },
  },
} satisfies TWMergeConfig

export const tv = createTV({ twMergeConfig })
