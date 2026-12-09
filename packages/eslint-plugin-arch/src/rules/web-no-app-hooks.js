import { relPath } from './_helper.js'
const SOLUTION =
  'feature固有は features/<f>/hooks へ、汎用primitivesは components/ui へ置け。詳細: docs/rules/web-no-app-hooks.md'

/** web-no-app-hooks: app/hooks禁止。feature hooksに寄せよ */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'app/hooks禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `app/hooks禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (filename.startsWith('app/hooks/')) {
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
        if (source.includes('~/hooks/') || source.includes('/app/hooks/')) {
          context.report({ node: node.source, messageId: 'violation' })
        }
      },
    }
  },
}
