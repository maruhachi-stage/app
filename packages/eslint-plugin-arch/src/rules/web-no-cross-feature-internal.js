import { relPath } from './_helper.js'

const SOLUTION =
  '他featureを参照してよいのは pages/ components/ model/ のみ。技術共通は features/shared へ上げよ。詳細: docs/rules/web-no-cross-feature-internal.md'

const PUBLIC_LAYERS = new Set(['pages', 'components', 'model'])

/** web-no-cross-feature-internal: 他featureは公開3層のみ。barrelは置かない */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: '他featureはpages/components/modelのみ参照可',
      solution: SOLUTION,
    },
    messages: {
      barrel: `barrel経由の参照は廃止。ファイルを名指しせよ。${SOLUTION}`,
      internal: `他featureの内部 "{{source}}" を参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const self = filename.match(/^app\/features\/([^/]+)\//)
    if (!self) return {}
    const ownFeature = self[1]
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        const target = source.replace(/\\/g, '/').match(/(?:^|\/)features\/([^/]+)(?:\/(.+))?$/)
        if (!target) return
        const [, other, rest] = target
        if (other === ownFeature) return
        // index.ts を廃止したので、feature名だけの参照は解決できない
        if (!rest) {
          context.report({ node: node.source, messageId: 'barrel', data: { source } })
          return
        }
        // shared は技術共通ライブラリ。層を問わず参照してよい
        if (other === 'shared') return
        const layer = rest.split('/')[0]
        if (PUBLIC_LAYERS.has(layer)) return
        context.report({ node: node.source, messageId: 'internal', data: { source } })
      },
    }
  },
}
