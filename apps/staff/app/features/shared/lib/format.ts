/** 管理画面の表示形式（Figma 準拠: `2026/11/23`、`2026/11/23 22:41`、`¥27,040,000`）。 */

const pad = (value: number) => String(value).padStart(2, '0')

function toDate(value: string | Date): Date | null {
    const date = value instanceof Date ? value : new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string | Date): string {
    const date = toDate(value)
    if (!date) return '—'
    return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`
}

export function formatDateTime(value: string | Date): string {
    const date = toDate(value)
    if (!date) return '—'
    return `${formatDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatYen(amount: number): string {
    return `¥${Math.trunc(amount).toLocaleString('ja-JP')}`
}
