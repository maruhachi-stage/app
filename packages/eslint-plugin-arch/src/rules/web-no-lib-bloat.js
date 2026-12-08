import { relPath } from './_helper.js'
const SOLUTION =
  'template の lib/ は api-client, api-client-error, client-error, cn のみ許可。案件固有は必要な案件側で足せ。詳細: docs/rules/web-no-lib-bloat.md'

/** web-no-lib-bloat: libは4件のみ許可 */
const ALLOWED = new Set(['api-client', 'api-client-error', 'client-error', 'cn'])

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'libは4件のみ許可',
      solution: SOLUTION,
    },
    messages: {
      violation: `lib/{{source}}はtemplate外。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const fileMatch = filename.match(/^app\/lib\/([^/.]+)/)
    if (fileMatch && !ALLOWED.has(fileMatch[1])) {
      return {
        Program(node) {
          context.report({ node, messageId: 'violation', data: { source: fileMatch[1] } })
        },
      }
    }
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        const m = source.match(/(?:~\/|\/app\/|\.\.?\/)lib\/([^./]+)/)
        if (!m) return
        if (!ALLOWED.has(m[1])) {
          context.report({ node: node.source, messageId: 'violation', data: { source: m[1] } })
        }
      },
    }
  },
}
