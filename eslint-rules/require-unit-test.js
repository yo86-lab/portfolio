import { existsSync, readFileSync } from 'node:fs'

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
])

function testFileFor(filename) {
  return filename.replace(/\.ts$/, '.test.ts')
}

function importedNames(testFile, parser) {
  const text = readFileSync(testFile, 'utf8')
  const options = { sourceType: 'module', ecmaVersion: 'latest' }
  const ast = parser.parseForESLint
    ? parser.parseForESLint(text, options).ast
    : parser.parse(text, options)

  return new Set(
    ast.body
      .filter((statement) => statement.type === 'ImportDeclaration')
      .flatMap((statement) => statement.specifiers)
      .map((specifier) =>
        specifier.type === 'ImportSpecifier'
          ? specifier.imported.name
          : 'default',
      ),
  )
}

function localFunctionNames(program) {
  const names = new Set()

  for (const statement of program.body) {
    if (statement.type === 'FunctionDeclaration') names.add(statement.id.name)
    if (statement.type === 'VariableDeclaration') {
      for (const { id, init } of statement.declarations) {
        if (id.type === 'Identifier' && FUNCTION_TYPES.has(init?.type)) {
          names.add(id.name)
        }
      }
    }
  }

  return names
}

function exportedFunctions(program) {
  const localFunctions = localFunctionNames(program)
  const exported = []

  for (const statement of program.body) {
    if (statement.type === 'ExportDefaultDeclaration') {
      const { declaration } = statement
      const isFunction =
        FUNCTION_TYPES.has(declaration.type) ||
        (declaration.type === 'Identifier' &&
          localFunctions.has(declaration.name))

      if (isFunction) exported.push({ name: 'default', node: statement })
    }

    if (statement.type !== 'ExportNamedDeclaration' || statement.source) {
      continue
    }

    const { declaration } = statement

    if (declaration?.type === 'FunctionDeclaration') {
      exported.push({ name: declaration.id.name, node: declaration.id })
    }

    if (declaration?.type === 'VariableDeclaration') {
      for (const { id, init } of declaration.declarations) {
        if (id.type === 'Identifier' && FUNCTION_TYPES.has(init?.type)) {
          exported.push({ name: id.name, node: id })
        }
      }
    }

    for (const specifier of statement.specifiers) {
      if (localFunctions.has(specifier.local.name)) {
        exported.push({ name: specifier.exported.name, node: specifier })
      }
    }
  }

  return exported
}

export const requireUnitTest = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require every function exported from a .ts file to be imported by its sibling .test.ts file',
    },
    schema: [],
    messages: {
      missingTestFile:
        "Exported function '{{name}}' has no unit test: create {{testFile}} and test it there.",
      untested:
        "Exported function '{{name}}' is not imported by {{testFile}}: add a unit test for it.",
    },
  },
  create(context) {
    return {
      Program(program) {
        const functions = exportedFunctions(program)
        if (functions.length === 0) return

        const testFile = testFileFor(context.filename)
        const data = { testFile: testFile.replace(`${context.cwd}/`, '') }

        if (!existsSync(testFile)) {
          for (const { name, node } of functions) {
            context.report({
              node,
              messageId: 'missingTestFile',
              data: { ...data, name },
            })
          }
          return
        }

        const tested = importedNames(testFile, context.languageOptions.parser)

        for (const { name, node } of functions) {
          if (tested.has(name)) continue
          context.report({
            node,
            messageId: 'untested',
            data: { ...data, name },
          })
        }
      },
    }
  },
}
