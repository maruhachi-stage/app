import { relPath, isIn, reportOnImport } from './_helper.js'

const SOLUTION =
  'api/contracts からimportし、http実装は route で注入せよ。詳細: docs/rules/web-no-pages-direct-http-dto.md'

/** web-no-pages-direct-http-dto */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'pages/componentsはapi/http,dto直参照禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `pages/componentsで "{{source}}" 直参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const isPage = isIn(filename, '/pages/') || isIn(filename, '/components/')
    if (!isPage) return {}
    if (!isIn(filename, 'app/features/')) return {}
    return {
      ImportDeclaration(node) {
        reportOnImport(context, node, /api\/http|api\/dto/, 'violation')
      },
    }
  },
}
