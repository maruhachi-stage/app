const SOLUTION =
  '型のみのimportは import type { ... } from ... に分けよ。詳細: docs/rules/common-require-import-type.md'

/** common-require-import-type: 型のみimportはimport typeに */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: '型のみimportはimport typeに',
      solution: SOLUTION,
    },
    messages: {
      violation: `型 "{{source}}" はimport typeを使え。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        if (node.importKind === 'type') return
        if (node.specifiers.length === 0) return

        const hasOnlyInlineTypeSpecifiers = node.specifiers.every(
          (s) => s.type === 'ImportSpecifier' && s.importKind === 'type',
        )
        if (hasOnlyInlineTypeSpecifiers) {
          context.report({ node, messageId: 'violation', data: { source } })
          return
        }

        const cleanSource = source.replace(/\.(js|ts|tsx)$/, '')
        const isTypeModule = /\/types$|DTO$|Dto$|Api$|\/dto\/|\/contracts\//.test(cleanSource)
        const allTypeLikeSpecifiers = node.specifiers.every(
          (s) =>
            s.type === 'ImportSpecifier' &&
            (s.importKind === 'type' || /^[A-Z]/.test(s.imported?.name ?? '')),
        )
        if (isTypeModule && allTypeLikeSpecifiers) {
          context.report({ node, messageId: 'violation', data: { source } })
        }
      },
    }
  },
}
