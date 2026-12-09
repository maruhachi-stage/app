import { Link } from 'react-router'
import { ADMIN_MENU, adminMenuHref } from '~/features/shared/model/admin-menu'

export function HomePage() {
    return (
        <div className="mx-auto max-w-[880px] pt-10 sm:pt-16">
            <h1 className="sr-only">トップ</h1>
            <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {ADMIN_MENU.map((item) => (
                    <li key={item.key}>
                        <Link
                            to={adminMenuHref(item)}
                            className="flex h-28 flex-col items-center justify-center gap-1.5 rounded-md border border-admin-border bg-admin-surface px-3 text-center transition hover:border-admin-accent hover:bg-admin-muted"
                        >
                            <span className="text-base font-bold">{item.label}</span>
                            {!item.available && (
                                <span className="text-xs text-admin-muted-foreground">準備中</span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    )
}
