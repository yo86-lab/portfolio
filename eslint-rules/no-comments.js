const DIRECTIVE_PATTERNS = [
  /^\s*eslint(-disable|-enable|-env)?\b/,
  /^\s*globals?\s/,
  /^\s*@ts-(expect-error|ignore|nocheck|check)\b/,
  /^\s*prettier-ignore\b/,
  /^\/\s*<reference\s/,
]

function isDirective(comment) {
  return DIRECTIVE_PATTERNS.some((pattern) => pattern.test(comment.value))
}

export const noComments = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow comments, JSDoc included, except tooling directives',
    },
    schema: [],
    messages: {
      unexpected:
        'Unexpected comment. Make the code self-explanatory; only tooling directives (eslint-disable, @ts-expect-error, prettier-ignore, /// <reference>) are allowed.',
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === 'Shebang' || isDirective(comment)) continue
          context.report({ loc: comment.loc, messageId: 'unexpected' })
        }
      },
    }
  },
}

export default { rules: { 'no-comments': noComments } }
