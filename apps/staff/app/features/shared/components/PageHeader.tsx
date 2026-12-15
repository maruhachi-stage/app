import type { ReactNode } from 'react'

/**
 * 管理画面の共通ヘッダー。パンくずは置かず、サイドバーと h1 で現在地を示す。
 * 下余白は 20px に固定する。
 */
export function PageHeader({
    title,
    description,
    actions,
    align = 'start',
}: {
    title: string
    description?: string
    actions?: ReactNode
    align?: 'start' | 'center'
}) {
    const centered = align === 'center'
    return (
        <header
            className={`mb-5 flex flex-col gap-3 ${
                centered
                    ? 'items-center text-center'
                    : 'sm:flex-row sm:items-end sm:justify-between'
            }`}
        >
            <div>
                <h1 className="text-2xl font-black tracking-tight">{title}</h1>
                {description && (
                    <p className="mt-1 text-sm font-bold text-admin-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
    )
}

/** 画面内の小見出し。右側に検索や操作を置ける。 */
export function SectionHeader({
    id,
    title,
    actions,
}: {
    id?: string
    title: string
    actions?: ReactNode
}) {
    return (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id={id} className="text-lg font-black">
                {title}
            </h2>
            {actions}
        </div>
    )
}
