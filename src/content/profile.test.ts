import { expect, it } from 'vitest'

import { profile } from './profile'

it('loads its data through its schema', () => {
  expect(profile).toBeDefined()
})
