import { relPath } from './_helper.js'
const SOLUTION =
  '型は feature の model/ に置き、複数 feature で使うものは features/shared へ移せ。詳細: docs/rules/web-no-app-types.md'

/** web-no-app-types: app/typesダンプ禁止。model同居が原則 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'app/typesダンプ禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `app/types禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (filename.startsWith('app/types/')) {
      return {
        Program(node) {
          context.report({ node, messageId: 'violation' })
        },
      }
    }
    return {}
  },
}
