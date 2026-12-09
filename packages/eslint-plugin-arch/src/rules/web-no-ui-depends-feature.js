import { relPath } from './_helper.js'
const SOLUTION =
  'uiはdomainなしprimitivesのみにし、domainや表示データは props で受け取れ。詳細: docs/rules/web-no-ui-depends-feature.md'

/** web-no-ui-depends-feature: 共有uiの逆流禁止。uiはfeaturesを知らない */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'app/components/uiからfeatures参照禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `uiからfeatures参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!filename.includes('app/components/ui/')) return {}
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        if (source.includes('features/')) {
          context.report({ node: node.source, messageId: 'violation' })
        }
      },
    }
  },
}
