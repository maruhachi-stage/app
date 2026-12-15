/**
 * Material Symbols の SVG は fill 属性を持たないため、そのまま material の
 * コンポーネントへ渡すと黒で描画される。文字色に追従させる。
 */
export function iconMarkup(svg: string): string {
    const opening = svg.slice(0, svg.indexOf('>'))
    return opening.includes('fill=') ? svg : svg.replace('<svg', '<svg fill="currentColor"')
}
