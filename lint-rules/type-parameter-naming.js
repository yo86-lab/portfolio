const TYPE_PARAMETER_NAME = /^(T|T[A-Z][A-Za-z]+)$/

export const typeParameterNaming = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require type parameters to be named T or T followed by a PascalCase word',
    },
    schema: [],
    messages: {
      invalid:
        "Type parameter '{{name}}' must be named T or start with T followed by a PascalCase word (e.g. TData).",
    },
  },
  create(context) {
    return {
      TSTypeParameter(node) {
        if (TYPE_PARAMETER_NAME.test(node.name.name)) return
        context.report({
          node: node.name,
          messageId: 'invalid',
          data: { name: node.name.name },
        })
      },
    }
  },
}
