import { relPath } from './_helper.js'
import { basename } from 'node:path'

const SOLUTION =
  'components/ 配下は .tsx のみ（index.ts を除く）。補助関数や型は model/ か lib/ へ移せ。詳細: docs/rules/web-components-tsx-only.md'

/** web-components-tsx-only: components配下は.tsxのみ (index.ts/test除く) */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'components配下は.tsxのみ。ロジック混入禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `components配下に .ts ファイル "{{file}}" を置くな。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!filename.startsWith('app/') || !filename.includes('/components/')) return {}
    if (!filename.endsWith('.ts') || filename.endsWith('.tsx')) return {}
    const base = basename(filename)
    if (base === 'index.ts' || base.endsWith('.test.ts') || base.endsWith('.d.ts')) return {}
    return {
      Program(node) {
        context.report({ node, messageId: 'violation', data: { file: base } })
      },
    }
  },
}
