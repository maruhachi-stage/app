import type { ReactNode } from 'react'
import { PiFilmSlateBold } from 'react-icons/pi'
import { Link } from 'react-router'

/** Figma のヘッダー（左にロゴ、右にログイン中ユーザーと操作）。ログイン画面でも使う。 */
export function AdminHeader({ children }: { children?: ReactNode }) {
    return (
        <header className="admin-layout__header flex items-center justify-between gap-3 px-4 sm:px-5">
            <Link to="/" className="flex items-center gap-3" aria-label="トップへ戻る">
                <span className="grid size-8 place-items-center rounded-md bg-admin-primary text-lg text-admin-primary-foreground">
                    <PiFilmSlateBold />
                </span>
                <span className="text-lg font-bold tracking-wide">maruhachi</span>
            </Link>
            {children && <div className="flex items-center gap-3">{children}</div>}
        </header>
    )
}
