import { relPath } from './_helper.js'

const SOLUTION =
  'DTOに触れてよいのは api/mappers と api/http だけ。pages/components/hooks/model は model/ の型を使え。詳細: docs/rules/web-no-dto-outside-mappers.md'

/** web-no-dto-outside-mappers: DTOはmappersとhttpだけ */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'DTOはapi/mappersとapi/httpだけが参照可',
      solution: SOLUTION,
    },
    messages: {
      violation: `DTO "{{source}}" をmappers外から参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    const feature = filename.match(/^app\/features\/[^/]+\/(.+)$/)
    if (!feature) return {}
    const rest = feature[1]
    if (
      rest.startsWith('api/mappers/') ||
      rest.startsWith('api/http/') ||
      rest.startsWith('api/dto/')
    ) {
      return {}
    }
    return {
      ImportDeclaration(node) {
        const source = node.source && node.source.value
        if (typeof source !== 'string') return
        if (/(?:^|\/)dto(?:\/|$)/.test(source.replace(/\\/g, '/'))) {
          context.report({ node: node.source, messageId: 'violation', data: { source } })
        }
      },
    }
  },
}
