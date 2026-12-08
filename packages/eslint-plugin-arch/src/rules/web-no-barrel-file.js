import { relPath } from './_helper.js'

const SOLUTION =
  'index.ts の再輸出は置かない。参照する側がファイルを名指しせよ。詳細: docs/rules/web-no-barrel-file.md'

/**
 * web-no-barrel-file: barrel(index.ts)禁止。
 * feature 直下の index.ts は web-no-feature-root-code、app/routes の index.tsx はルーターの index route なので対象外
 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'index.ts の再輸出ファイル（barrel）禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `barrel "{{file}}" を置くな。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const isNested = /^app\/(?:features\/[^/]+\/.+|components\/.+)\/index\.(?:ts|tsx)$/.test(
      filename,
    )
    const isComponentsRoot = /^app\/components\/index\.(?:ts|tsx)$/.test(filename)
    if (!isNested && !isComponentsRoot) return {}
    const file = filename.split('/').pop()
    return {
      Program(node) {
        context.report({ node, messageId: 'violation', data: { file } })
      },
    }
  },
}
