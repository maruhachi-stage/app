import { relPath } from './_helper.js'
const SOLUTION =
  'template の config/ は env のみ許可。案件固有の設定は必要な案件側で追加せよ。詳細: docs/rules/web-no-config-bloat.md'

/** web-no-config-bloat: configはenvのみ許可 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'configはenvのみ許可',
      solution: SOLUTION,
    },
    messages: {
      violation: `config/{{source}}はtemplate外。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const fileMatch = filename.match(/^app\/config\/([^/.]+)/)
    if (fileMatch && fileMatch[1] !== 'env') {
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
        const m = source.match(/(?:~\/|\/app\/|\.\.?\/)config\/([^./]+)/)
        if (!m) return
        if (m[1] !== 'env') {
          context.report({ node: node.source, messageId: 'violation', data: { source: m[1] } })
        }
      },
    }
  },
}
