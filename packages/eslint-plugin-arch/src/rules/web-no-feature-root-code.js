import { relPath } from './_helper.js'

const SOLUTION =
  'feature直下にファイルを置くな。hookは hooks/、表示は pages/ components/、型は model/、外部境界は api/ mock/ へ分けよ。詳細: docs/rules/web-no-feature-root-code.md'

/** web-no-feature-root-code: feature直下はファイル禁止。層を決めさせない */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'feature直下にファイルを置かない',
      solution: SOLUTION,
    },
    messages: {
      violation: `feature直下に "{{file}}" を置くな。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const featureFile = filename.match(/^app\/features\/[^/]+\/([^/]+)$/)
    if (!featureFile) return {}
    const base = featureFile[1]
    return {
      Program(node) {
        context.report({ node, messageId: 'violation', data: { file: base } })
      },
    }
  },
}
