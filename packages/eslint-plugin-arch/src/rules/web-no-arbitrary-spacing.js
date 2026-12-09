import { relPath } from './_helper.js'

const SOLUTION =
  'spacing スケールは 4px = 1 なので n/4 で書ける。寸法・位置・文字サイズは任意値でよい。詳細: docs/rules/web-no-arbitrary-spacing.md'

// 余白・間隔だけを対象にする。w/h/max-w/top/left/text はレイアウト実寸なので対象外
const SPACING_PREFIXES =
  'p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y'
const SPACING = new RegExp(`^(-?(?:${SPACING_PREFIXES}))-\\[(\\d+)px\\]$`)
// spacing の既定は 0.25rem = 4px。2px 単位（n/4 が整数か .5）までなら読みやすい
const STEP = 4
const CLASS_HELPERS = new Set(['cn', 'clsx', 'twMerge', 'cva'])

const toScale = (name, px) => `${name}-${px / STEP}`

const isClassHelper = (node) =>
  node?.type === 'CallExpression' &&
  node.callee?.type === 'Identifier' &&
  CLASS_HELPERS.has(node.callee.name)

const isClassNameAttr = (node) =>
  node?.type === 'JSXAttribute' && (node.name?.name === 'className' || node.name?.name === 'class')

/** 文字列ノードから違反トークンと修正後トークンを取り出す */
const collect = (text) => {
  const hits = []
  for (const token of text.split(/\s+/)) {
    if (!token) continue
    // md:pb-[76px] のような variant は末尾のトークンだけ見る
    const variants = token.match(/^.*:/)
    const body = variants ? token.slice(variants[0].length) : token
    const m = body.match(SPACING)
    if (!m) continue
    const px = Number(m[2])
    if (px % 2 !== 0) continue
    const scale = toScale(m[1], px)
    hits.push({ token, fixed: (variants ? variants[0] : '') + scale })
  }
  return hits
}

/** web-no-arbitrary-spacing: 余白・間隔の任意px値をspacingスケールへ矯正する */
export default {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description: '余白・間隔の任意px値をspacingスケールに揃える',
      solution: SOLUTION,
    },
    messages: {
      violation: `余白・間隔に任意px値。{{tokens}} へ直せ。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context)
    // Tailwind を使う web アプリのソースだけを対象にする
    if (!/^app\/.*\.(ts|tsx)$/.test(filename)) return {}

    const check = (node) => {
      const hits = collect(node.value)
      if (!hits.length) return
      context.report({
        node,
        messageId: 'violation',
        data: { tokens: hits.map((hit) => `${hit.token} → ${hit.fixed}`).join(', ') },
        fix(fixer) {
          let next = node.value
          for (const hit of hits) next = next.replace(hit.token, hit.fixed)
          const quote = node.raw[0] === '"' ? '"' : "'"
          return fixer.replaceText(node, `${quote}${next}${quote}`)
        },
      })
    }

    return {
      JSXAttribute(node) {
        if (!isClassNameAttr(node)) return
        const value = node.value
        if (value?.type === 'Literal' && typeof value.value === 'string') {
          check(value)
          return
        }
        if (value?.type !== 'JSXExpressionContainer') return
        if (value.expression?.type === 'Literal' && typeof value.expression.value === 'string') {
          check(value.expression)
        }
      },
      CallExpression(node) {
        if (!isClassHelper(node)) return
        for (const arg of node.arguments) {
          if (arg.type === 'Literal' && typeof arg.value === 'string') check(arg)
        }
      },
    }
  },
}
