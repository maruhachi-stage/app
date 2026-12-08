import { relPath } from './_helper.js'
const SOLUTION =
  '他feature内部(model/api/hooks)を直接importせず、相手featureの公開 index.ts 経由にせよ。詳細: docs/rules/web-no-cross-feature-deep-import.md'

/** web-no-cross-feature-deep-import: Feature間は公開index経由のみ */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Feature間直参照禁止。公開index経由のみ',
      solution: SOLUTION,
    },
    messages: {
      violation: `他feature深部 "{{source}}" 直参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const m = filename.match(/^app\/features\/([^/]+)\//)
    if (!m) return {}
    const self = m[1]
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        const norm = source.replace(/\\/g, '/')
        const tm = norm.match(/features\/([^/]+)\/(.+)/)
        if (!tm) return
        const other = tm[1]
        const rest = tm[2]
        if (other === self) return
        if (rest === 'index' || rest === 'index.ts' || rest.startsWith('index.')) return
        context.report({ node: node.source, messageId: 'violation', data: { source } })
      },
    }
  },
}
