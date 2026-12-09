const SOLUTION =
  'as any で境界を潰すな。外部形式は unknown で受け、型ガードか mapper で変換せよ。詳細: docs/rules/common-no-as-any.md'

/** common-no-as-any: as any 禁止。as const など必要な断言は許可 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'as any 禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `as any 禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    return {
      TSAsExpression(node) {
        if (node.typeAnnotation?.type === 'TSAnyKeyword') {
          context.report({ node, messageId: 'violation' })
        }
      },
    }
  },
}
