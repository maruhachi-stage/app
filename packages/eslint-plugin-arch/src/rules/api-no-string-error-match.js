import { relPath } from './_helper.js'

const SOLUTION =
  'code付きErrorクラス (例: TodoNotFoundError) を使い、switch(error.code) / instanceof で分岐せよ。詳細: docs/rules/api-no-string-error-match.md'

function isErrorMessageMember(node) {
  return (
    node?.type === 'MemberExpression' &&
    node.property?.type === 'Identifier' &&
    node.property.name === 'message'
  )
}

/** api-no-string-error-match: message文字列分岐禁止 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'error.message文字列分岐禁止。code付きError+switchのみ',
      solution: SOLUTION,
    },
    messages: {
      violation: `error.messageの文字列分岐禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!filename.startsWith('src/') || filename.includes('/test/')) {
      return {}
    }
    return {
      BinaryExpression(node) {
        if (!['===', '!==', '==', '!='].includes(node.operator)) return
        if (isErrorMessageMember(node.left) || isErrorMessageMember(node.right)) {
          context.report({ node, messageId: 'violation' })
        }
      },
      CallExpression(node) {
        const callee = node.callee
        if (callee?.type !== 'MemberExpression' || callee.property?.type !== 'Identifier') return
        if (callee.property.name !== 'includes') return
        const firstArg = node.arguments[0]
        const hasSqlLiteral =
          firstArg?.type === 'Literal' &&
          typeof firstArg.value === 'string' &&
          /UNIQUE|FOREIGN KEY/.test(firstArg.value)
        if (isErrorMessageMember(callee.object) || hasSqlLiteral) {
          context.report({ node, messageId: 'violation' })
        }
      },
    }
  },
}
