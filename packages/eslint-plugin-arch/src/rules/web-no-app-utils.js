import { relPath } from './_helper.js'
const SOLUTION =
  '技術共有は lib/、環境値は config/ へ寄せ、utils/ は増やすな。詳細: docs/rules/web-no-app-utils.md'

/** web-no-app-utils: app/utils禁止。lib/configに二分せよ */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'app/utils禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `app/utils禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (filename.startsWith('app/utils/')) {
      return {
        Program(node) {
          context.report({ node, messageId: 'violation' })
        },
      }
    }
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        if (source.includes('~/utils/') || source.includes('/app/utils/')) {
          context.report({ node: node.source, messageId: 'violation' })
        }
      },
    }
  },
}
