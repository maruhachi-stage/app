import { basename } from 'node:path'
import { relPath } from './_helper.js'

const SOLUTION =
  'hooks/ は use* の名前で、1ファイル1フック。型・定数は model/ へ移せ。詳細: docs/rules/web-hooks-file-naming.md'

const isHookName = (name) => typeof name === 'string' && /^use[A-Z0-9]/.test(name)

/** web-hooks-file-naming: hooks/ は use* 1ファイル1フック */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'hooks/ は use* 1ファイル1フック',
      solution: SOLUTION,
    },
    messages: {
      filename: `hooks/ の名前は use* にせよ。"{{file}}" は置けない。${SOLUTION}`,
      empty: `hooks/ に use* の関数が無い。${SOLUTION}`,
      multiple: `hooks/ は1ファイル1フック。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    if (!/^app\/features\/[^/]+\/hooks\//.test(filename)) return {}
    const file = basename(filename)
    const badName = !/^use[A-Z0-9]/.test(file)
    let hooks = 0
    return {
      Program(node) {
        if (badName) context.report({ node, messageId: 'filename', data: { file } })
      },
      ExportNamedDeclaration(node) {
        const declaration = node.declaration
        if (!declaration) return
        if (declaration.type === 'FunctionDeclaration') {
          if (isHookName(declaration.id?.name)) hooks += 1
          return
        }
        if (declaration.type === 'VariableDeclaration') {
          for (const declarator of declaration.declarations) {
            if (declarator.id?.type !== 'Identifier' || !isHookName(declarator.id.name)) continue
            const init = declarator.init?.type
            if (
              init === 'ArrowFunctionExpression' ||
              init === 'FunctionExpression' ||
              init === 'CallExpression'
            ) {
              hooks += 1
            }
          }
        }
      },
      'Program:exit'(node) {
        if (hooks === 0) context.report({ node, messageId: 'empty' })
        if (hooks > 1) context.report({ node, messageId: 'multiple' })
      },
    }
  },
}
