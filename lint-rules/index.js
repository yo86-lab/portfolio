import { noComments } from './no-comments.js'
import { requireUnitTest } from './require-unit-test.js'
import { typeParameterNaming } from './type-parameter-naming.js'

export default {
  meta: { name: 'local' },
  rules: {
    'no-comments': noComments,
    'require-unit-test': requireUnitTest,
    'type-parameter-naming': typeParameterNaming,
  },
}
