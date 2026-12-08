import { relPath } from './_helper.js'
const SOLUTION =
  'mockの生成は routes/ または test/ に集約し、page/hooksは props や引数で受け取れ。詳細: docs/rules/web-no-direct-mock-in-page.md'

/** web-no-direct-mock-in-page: mock生成はroute/testに集約。page/hooks直呼び禁止 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'pages/components/hooksからmock直import禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `mock直参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const isTarget =
      filename.includes('/pages/') ||
      filename.includes('/components/') ||
      filename.includes('/hooks/')
    if (!isTarget) return {}
    if (!filename.includes('app/features/')) return {}
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        if (/(^|\/)mock(\/|$)/.test(source)) {
          context.report({ node: node.source, messageId: 'violation' })
        }
      },
    }
  },
}
