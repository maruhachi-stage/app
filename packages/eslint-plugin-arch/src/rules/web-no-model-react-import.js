import { relPath, isIn, reportOnImport } from './_helper.js'

const SOLUTION =
  'modelは型・検証・業務ルールのみ置き、UI表示は components/pages へ、外部形式は dto/mappers へ分けよ。詳細: docs/rules/web-no-model-react-import.md'

/** web-no-model-react-import */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'modelはReact/Routerに依存禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `modelで "{{source}}" 依存禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!isIn(filename, '/model/')) return {}
    if (!isIn(filename, 'app/features/')) return {}
    return {
      ImportDeclaration(node) {
        reportOnImport(context, node, /^react$|^react-router$|^react-dom$|react\//, 'violation')
      },
    }
  },
}
