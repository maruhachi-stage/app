import { relPath, isIn, reportOnImport } from './_helper.js'

const SOLUTION =
  'hooksは api/contracts に依存し、具体実装(http/mock)は引数で受け取れ。詳細: docs/rules/web-no-hooks-direct-http.md'

/** web-no-hooks-direct-http */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'hooksはapi/http直参照禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `hooksで "{{source}}" 直参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!isIn(filename, '/hooks/')) return {}
    if (!isIn(filename, 'app/features/')) return {}
    return {
      ImportDeclaration(node) {
        reportOnImport(context, node, /api\/http/, 'violation')
      },
    }
  },
}
