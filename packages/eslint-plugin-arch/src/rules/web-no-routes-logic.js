import { relPath } from './_helper.js'
const SOLUTION =
  'fetch直書きは feature の api/http へ移し、route は clientLoader と Page 呼び出しに留めよ。詳細: docs/rules/web-no-routes-logic.md'

/** web-no-routes-logic: routesはloader/action/meta/EB+Page呼び出しのみ */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'routesでfetch直書き・業務ロジック禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `routesでfetch直書き禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!filename.includes('app/routes/')) return {}
    return {
      CallExpression(node) {
        if (node.callee && node.callee.type === 'Identifier' && node.callee.name === 'fetch') {
          context.report({ node, messageId: 'violation' })
        }
      },
    }
  },
}
