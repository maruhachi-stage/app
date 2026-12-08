import { relPath } from './_helper.js'
const SOLUTION =
  'lib/ は api-client, api-client-error, client-error, cn のみ許可。案件固有は rule の allow で足すか、feature 内へ移せ。詳細: docs/rules/web-no-lib-bloat.md'

/** web-no-lib-bloat: libはtemplateの許可名のみ。テストは同居してよい */
const DEFAULT_ALLOWED = ['api-client', 'api-client-error', 'client-error', 'cn']

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'libは許可名のみ (allow で差し替え可)',
      solution: SOLUTION,
    },
    messages: {
      violation: `lib/{{source}}はtemplate外。${SOLUTION}`,
    },
    schema: [
      {
        type: 'object',
        properties: {
          allow: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const allowed = new Set(context.options?.[0]?.allow ?? DEFAULT_ALLOWED)
    const filename = relPath(context)
    // 拡張子を落として許可名と比べる。api-client.test.ts を api-client と誤認しない
    const fileMatch = filename.match(/^app\/lib\/([^/]+)$/)
    if (fileMatch) {
      const name = fileMatch[1].replace(/\.(ts|tsx)$/, '')
      const isTest = /\.test$/.test(name)
      if (!isTest && !allowed.has(name)) {
        return {
          Program(node) {
            context.report({ node, messageId: 'violation', data: { source: name } })
          },
        }
      }
    }
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        const m = source.match(/(?:~\/|\/app\/|\.\.?\/)lib\/([^./]+)/)
        if (!m) return
        if (!allowed.has(m[1])) {
          context.report({ node: node.source, messageId: 'violation', data: { source: m[1] } })
        }
      },
    }
  },
}
