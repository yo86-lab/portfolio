//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'
import betterTailwindcss from 'eslint-plugin-better-tailwindcss'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import local from './eslint-rules/index.js'

const tailwindPaletteColors = [
  'slate',
  'gray',
  'zinc',
  'neutral',
  'stone',
  'mauve',
  'olive',
  'mist',
  'taupe',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
].join('|')

const tailwindColorUtilities = [
  'bg',
  'text',
  'border',
  'border-[xytrblse]',
  'outline',
  'ring',
  'ring-offset',
  'inset-ring',
  'divide',
  'fill',
  'stroke',
  'decoration',
  'accent',
  'caret',
  'shadow',
  'inset-shadow',
  'drop-shadow',
  'text-shadow',
  'placeholder',
  'from',
  'via',
  'to',
].join('|')

export default [
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
    },
  },
  {
    ...reactHooks.configs.flat.recommended,
    files: ['**/*.{js,jsx,ts,tsx}'],
  },
  {
    ...jsxA11y.flatConfigs.recommended,
    files: ['**/*.{jsx,tsx}'],
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/styles.css',
        rootFontSize: 16,
      },
    },
    rules: {
      'better-tailwindcss/no-unknown-classes': 'error',
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-duplicate-classes': 'error',
      'better-tailwindcss/no-deprecated-classes': 'error',
      'better-tailwindcss/enforce-canonical-classes': 'error',
      'better-tailwindcss/no-restricted-classes': [
        'error',
        {
          restrict: [
            {
              pattern: `^(?:\\S*:)?!?(?:${tailwindColorUtilities})-((?:${tailwindPaletteColors})-\\d+|black|white)(?:/\\S+)?!?$`,
              message:
                'Use a color token from src/styles.css instead of the Tailwind palette color "$1".',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { local },
    rules: { 'local/no-comments': 'error' },
  },
  {
    files: ['src/routes/**'],
    rules: { 'local/no-comments': 'off' },
  },
  {
    files: ['src/**/*.ts'],
    ignores: [
      'src/**/*.test.ts',
      'src/**/*.d.ts',
      'src/routes/**',
      'src/env.ts',
      'src/server.ts',
      'src/start.ts',
      'src/integrations/github/get-contributions.ts',
      'src/integrations/email/send-contact-message.ts',
      'src/pages/contact/private/contact-form/private/submit-contact-form.ts',
    ],
    plugins: { local },
    rules: { 'local/require-unit-test': 'error' },
  },
  {
    ignores: [
      '.output/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'eslint.config.js',
      'prettier.config.js',
      'src/paraglide/**',
      'src/routeTree.gen.ts',
    ],
  },
]
