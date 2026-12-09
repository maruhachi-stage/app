import { relPath, isIn } from './_helper.js'

const SOLUTION =
  'OpenAPI route schema に寄せ、controller は c.req.valid() のみを使え。詳細: docs/rules/api-controller-only-valid.md'

const FORBIDDEN_REQ_METHODS = new Set(['query', 'param', 'json', 'text', 'formData', 'parseBody'])

/** api-controller-only-valid: controllerはc.req.valid()のみ。独自safeParse禁止 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'controllerはc.req.valid()のみ受け取る',
      solution: SOLUTION,
    },
    messages: {
      violation: `controllerで独自バリデーション "{{found}}" 禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!isIn(filename, 'src/presentation/controllers/')) return {}
    return {
      Identifier(node) {
        if (node.name === 'safeParse') {
          context.report({ node, messageId: 'violation', data: { found: 'safeParse' } })
        }
      },
      MemberExpression(node) {
        if (node.property?.type !== 'Identifier') return
        const prop = node.property.name
        if (
          node.object?.type === 'MemberExpression' &&
          node.object.property?.type === 'Identifier' &&
          node.object.property.name === 'req' &&
          FORBIDDEN_REQ_METHODS.has(prop)
        ) {
          context.report({
            node,
            messageId: 'violation',
            data: { found: context.sourceCode.getText(node) },
          })
          return
        }
        if (node.object?.type === 'Identifier' && node.object.name === 'z' && prop === 'object') {
          context.report({ node, messageId: 'violation', data: { found: 'z.object' } })
        }
      },
    }
  },
}
