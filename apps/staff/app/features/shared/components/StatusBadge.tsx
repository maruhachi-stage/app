import type { ReactNode } from 'react'

export type StatusTone = 'default' | 'success' | 'warning' | 'danger'

const TONE_CLASSES: Record<StatusTone, string> = {
    default:
        'bg-[color:var(--mtrl-sys-color-surface-container-highest)] text-[color:var(--mtrl-sys-color-on-surface-variant)]',
    success:
        'bg-[color:var(--mtrl-sys-color-secondary-container)] text-[color:var(--mtrl-sys-color-on-secondary-container)]',
    warning:
        'bg-[color:var(--mtrl-sys-color-warning)] text-[color:var(--mtrl-sys-color-on-warning)]',
    danger: 'bg-[color:var(--mtrl-sys-color-error-container)] text-[color:var(--mtrl-sys-color-on-error-container)]',
}

/** 状態バッジ。M3 のトーナルなカラーで固定する。 */
export function StatusBadge({
    children,
    tone = 'default',
}: {
    children: ReactNode
    tone?: StatusTone
}) {
    return (
        <span
            className={`inline-flex rounded-m3-full px-2.5 py-1 text-xs font-black whitespace-nowrap ${TONE_CLASSES[tone]}`}
        >
            {children}
        </span>
    )
}
