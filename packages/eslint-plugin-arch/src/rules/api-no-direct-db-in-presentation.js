import { relPath, isIn, reportOnImport } from './_helper.js'

const SOLUTION =
  'DB操作は application service + repository 経由にせよ。詳細: docs/rules/api-no-direct-db-in-presentation.md'

/** api-no-direct-db-in-presentation: presentationからDB直操作禁止 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'presentationからDB直操作禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `presentation層でDB直参照 "{{source}}" 禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!isIn(filename, 'src/presentation/')) return {}
    return {
      ImportDeclaration(node) {
        reportOnImport(
          context,
          node,
          /(^|\/)drizzle(-orm)?(\/|$)|(^|\/)getDb(\.|\/|$)|(^|\/)d1(\.|\/|$)/i,
          'violation',
        )
      },
    }
  },
}
