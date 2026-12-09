import type { ReactNode } from 'react'
import { usePageTitle } from './PageTitle'

export function PageHeader({
    title,
    description,
    action,
}: {
    title: string
    description: string
    action?: ReactNode
}) {
    usePageTitle(title)

    return (
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h1 className="text-2xl font-black">{title}</h1>
                <p className="mt-1 text-sm font-bold text-admin-muted-foreground">{description}</p>
            </div>
            {action}
        </header>
    )
}
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <section
            className={`rounded-xl border border-admin-border bg-admin-surface p-5 shadow-sm ${className}`}
        >
            {children}
        </section>
    )
}
export function Kpi({ label, value, detail }: { label: string; value: string; detail?: string }) {
    return (
        <Card>
            <p className="text-xs font-black text-admin-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-black">{value}</p>
            {detail && (
                <p className="mt-1 text-xs font-bold text-admin-muted-foreground">{detail}</p>
            )}
        </Card>
    )
}
export function Badge({
    children,
    tone = 'default',
}: {
    children: ReactNode
    tone?: 'default' | 'success' | 'danger' | 'warning'
}) {
    const colors = {
        default: 'bg-admin-muted text-admin-muted-foreground',
        success: 'bg-emerald-100 text-emerald-700',
        danger: 'bg-rose-100 text-rose-700',
        warning: 'bg-amber-100 text-amber-700',
    }
    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-black ${colors[tone]}`}>
            {children}
        </span>
    )
}
export function TableShell({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-admin-border bg-admin-surface shadow-sm">
            <table className="min-w-full text-left text-sm">{children}</table>
        </div>
    )
}
export const th =
    'whitespace-nowrap border-b border-admin-border bg-admin-muted px-4 py-3 text-xs font-black text-admin-muted-foreground'
export const td = 'whitespace-nowrap border-b border-admin-border px-4 py-3 font-bold'
