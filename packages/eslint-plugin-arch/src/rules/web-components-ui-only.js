import { relPath } from './_helper.js'

const SOLUTION =
  'app/components 直下は ui/ と index.ts のみ。primitiveは ui/ へ、feature固有は feature の components/ へ移せ。詳細: docs/rules/web-components-ui-only.md'

/** web-components-ui-only: 共有componentはui/に集約。components直下の寄せ集めを禁止 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'app/components は ui/ と index.ts のみ許可',
      solution: SOLUTION,
    },
    messages: {
      violation: `components直下に "{{file}}" を置くな。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const under = filename.match(/^app\/components\/(.+)$/)
    if (!under) return {}
    const rest = under[1]
    if (/^ui\//.test(rest)) return {}
    if (/^index\.(ts|tsx)$/.test(rest)) return {}
    return {
      Program(node) {
        context.report({ node, messageId: 'violation', data: { file: rest } })
      },
    }
  },
}
