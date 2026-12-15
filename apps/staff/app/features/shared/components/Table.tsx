import type { ReactNode } from 'react'

/** 枠線を使わない M3 の表。行は面の色と hover で区切る。 */
export function Table({ children, label }: { children: ReactNode; label?: string }) {
    return (
        <div
            className="overflow-x-auto rounded-m3-lg bg-admin-canvas"
            role="region"
            aria-label={label}
        >
            <table className="w-full border-collapse text-left text-sm [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-[color:var(--mtrl-sys-color-surface-container-high)]">
                {children}
            </table>
        </div>
    )
}

export const th = 'whitespace-nowrap px-4 py-3 text-xs font-black text-admin-muted-foreground'
export const td = 'px-4 py-3 align-middle font-bold'
