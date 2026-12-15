/** 連続する同じ groupKey の行をまとめる。 */
export function groupRows<T>(
    rows: readonly T[],
    groupKey?: (row: T) => string,
): { key: string; rows: T[] }[] {
    if (!groupKey) return [{ key: 'all', rows: [...rows] }]
    const groups: { key: string; rows: T[] }[] = []
    for (const row of rows) {
        const key = groupKey(row)
        const last = groups[groups.length - 1]
        if (last && last.key === key) last.rows.push(row)
        else groups.push({ key, rows: [row] })
    }
    return groups
}
