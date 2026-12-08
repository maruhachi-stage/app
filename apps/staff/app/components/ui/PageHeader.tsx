import type { ReactNode } from 'react'
import { Link } from 'react-router'

type PageHeaderProps = {
    title: string
    description?: string
    actions?: ReactNode
}

/** パンくず（トップ / 画面名）、見出し、説明、右上の操作をまとめた画面の先頭部分。 */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
    return (
        <div className="mb-8">
            <nav aria-label="パンくずリスト" className="text-xs text-admin-muted-foreground">
                <Link to="/" className="underline underline-offset-2 hover:text-admin-foreground">
                    トップ
                </Link>
                <span className="mx-1">/</span>
                <span aria-current="page">{title}</span>
            </nav>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">{title}</h1>
                    {description && (
                        <p className="mt-3 text-sm text-admin-muted-foreground">{description}</p>
                    )}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
            </div>
        </div>
    )
}

/** 画面内の小見出し。右側にリンクや検索欄を置ける。 */
export function SectionHeader({ title, actions }: { title: string; actions?: ReactNode }) {
    return (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold">{title}</h2>
            {actions}
        </div>
    )
}
