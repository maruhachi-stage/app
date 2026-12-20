import { Menu, MenuItem } from 'material/react'
import type { AuthenticatedStaff } from '~/features/auth/model/staff'
import { useAccountMenu } from '~/features/shared/hooks/useAccountMenu'

/**
 * サイドバー下端のアカウント欄。クリック（または Enter / Space）でログアウトの
 * フローティングメニューを開く。折りたたみ時は文字を隠してアイコンだけにする。
 */
export function SidebarAccount({
    staff,
    expanded,
    onLogout,
}: {
    staff: AuthenticatedStaff
    expanded: boolean
    onLogout: () => void
}) {
    const { open, anchor, setAnchor, openMenu, closeMenu, handleSelect } = useAccountMenu(onLogout)

    return (
        <>
            <div
                className="mx-5 mb-3 flex h-14 min-h-14 flex-none cursor-pointer items-center gap-2.5 overflow-hidden rounded-m3-full bg-white/[0.06] px-2.5 backdrop-blur-sm transition-colors duration-300 ease-out hover:bg-white/[0.1]"
                tabIndex={0}
                role="button"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="アカウントメニュー"
                onClick={openMenu}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        openMenu()
                    }
                }}
            >
                <span
                    className="grid size-9 flex-none place-items-center rounded-m3-full bg-white/[0.08] text-sm font-black text-admin-foreground backdrop-blur-sm"
                    aria-hidden
                >
                    {staff.displayName.slice(0, 1)}
                </span>
                <span
                    className={`pointer-events-none absolute top-1/2 left-[56px] right-4 flex -translate-y-1/2 flex-col leading-tight whitespace-nowrap transition-opacity duration-200 ease-out ${
                        expanded ? 'opacity-100 delay-300' : 'opacity-0'
                    }`}
                >
                    <span className="truncate text-sm font-bold">{staff.displayName}</span>
                    <span className="truncate text-xs text-admin-muted-foreground">
                        {staff.role.name}
                    </span>
                </span>
                <span
                    ref={setAnchor}
                    className="pointer-events-none absolute right-2 bottom-0 block size-0"
                    aria-hidden
                />
            </div>

            <Menu
                anchor={anchor ?? undefined}
                open={open}
                position="top-start"
                aria-label="アカウントメニュー"
                onClose={closeMenu}
                onSelect={(event) => handleSelect(event.detail.value)}
            >
                <MenuItem value="logout" label="ログアウト" />
            </Menu>
        </>
    )
}
