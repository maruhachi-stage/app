import { relPath, isIn, reportOnImport } from './_helper.js'

const SOLUTION =
  'domain/interfaces に契約を切り、DI container から infra 実装を注入せよ。詳細: docs/rules/api-no-application-depends-infra-impl.md'

/**
 * api-no-application-depends-infra-impl
 * applicationはinfra具体実装に依存しない。契約経由のみ。
 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'applicationはinfrastructure具体実装に依存禁止',
      solution: SOLUTION,
    },
    messages: {
      violation: `application層から "{{source}}" (infra実装) をimport禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!isIn(filename, 'src/application/')) return {}
    return {
      ImportDeclaration(node) {
        reportOnImport(context, node, /infrastructure\//, 'violation')
      },
    }
  },
}
