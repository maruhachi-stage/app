import { relPath } from './_helper.js'

const SOLUTION =
  'mappers は DTO⇔model の純粋変換だけ。通信・React・storage は api/http か hooks へ移せ。詳細: docs/rules/web-mappers-pure.md'

const IMPURE_IMPORT =
  /^react$|^react-dom$|^react-router$|^react\/|api\/http|~\/lib\/api-client|mock\//
const IMPURE_IDENTIFIER = new Set(['localStorage', 'sessionStorage', 'indexedDB'])

/** web-mappers-pure: mappersは純粋関数のみ */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'mappersは純粋関数のみ',
      solution: SOLUTION,
    },
    messages: {
      impureImport: `mappersで "{{source}}" をimport禁止。${SOLUTION}`,
      sideEffect: `mappersで "{{name}}" を呼ぶな。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!/^app\/features\/[^/]+\/api\/mappers\//.test(filename)) return {}
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        const norm = source.replace(/\\/g, '/')
        if (IMPURE_IMPORT.test(norm)) {
          context.report({ node: node.source, messageId: 'impureImport', data: { source } })
        }
      },
      CallExpression(node) {
        if (node.callee?.type === 'Identifier' && node.callee.name === 'fetch') {
          context.report({ node, messageId: 'sideEffect', data: { name: 'fetch' } })
        }
      },
      Identifier(node) {
        if (!IMPURE_IDENTIFIER.has(node.name)) return
        if (node.parent?.type === 'MemberExpression' && node.parent.object === node) {
          context.report({ node, messageId: 'sideEffect', data: { name: node.name } })
        }
      },
    }
  },
}
