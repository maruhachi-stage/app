import { relPath } from './_helper.js'
const SOLUTION =
  'app配下間のimportは原則 ~/ alias を使え (例: ~/features/todos/model/todo)。詳細: docs/rules/common-no-deep-relative.md'

/** common-no-deep-relative: webの深い相対禁止、~/強制 (apiは相対運用なので対象外) */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: '深い相対import禁止。~/aliasを使え (webのみ)',
      solution: SOLUTION,
    },
    messages: {
      violation: `深い相対 "{{source}}" 禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    // api templateはaliasなし相対運用。web(app/)のみ対象
    if (!filename.startsWith('app/')) return {}
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        if (source.startsWith('../../')) {
          context.report({ node: node.source, messageId: 'violation', data: { source } })
        }
      },
    }
  },
}
