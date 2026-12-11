import { NavigationRail, NavigationRailItem } from 'material/react'
import type { AuthenticatedStaff } from '~/features/auth/model/staff'
import { NAV_ICON_MARKUP } from '~/features/shared/model/nav-icon-markup'
import { visibleNavItems } from '~/features/shared/model/nav'
import { SidebarAccount } from '~/features/shared/components/SidebarAccount'
import { SidebarHeader } from '~/features/shared/components/SidebarHeader'
import { useNavigationRail } from '~/features/shared/hooks/useNavigationRail'
import type { MouseEvent } from 'react'

type SidebarProps = {
    staff: AuthenticatedStaff
    expanded: boolean
    currentKey: string | null
    onSelect: (key: string) => void
    onToggle: (event: MouseEvent<HTMLElement>) => void
    onLogout: () => void
}

/**
 * 左サイドバー。開閉ボタンはレールの外に固定で置き、開閉しても位置が変わらない。
 * スクロールとフェードの面倒は useNavigationRail が見る。
 */
export function Sidebar({
    staff,
    expanded,
    currentKey,
    onSelect,
    onToggle,
    onLogout,
}: SidebarProps) {
    const items = visibleNavItems(staff)
    const separatorKey = items.find((item) => item.separatorBefore)?.key
    const { wrapRef, mask } = useNavigationRail(separatorKey)

    return (
        <div className="group sticky top-0 relative flex h-dvh shrink-0 flex-col bg-admin-canvas">
            <SidebarHeader expanded={expanded} onToggle={onToggle} />

            <div ref={wrapRef} className="min-h-0 flex-1">
                <NavigationRail
                    className="block h-full"
                    style={{ maskImage: mask }}
                    aria-label="メインメニュー"
                    value={currentKey ?? undefined}
                    expanded={expanded}
                    noToggle
                    onChange={(event) => onSelect(event.detail.value)}
                >
                    {items.map((item) => (
                        <NavigationRailItem
                            key={item.key}
                            value={item.key}
                            label={item.label}
                            icon={NAV_ICON_MARKUP[item.icon]}
                        />
                    ))}
                </NavigationRail>
            </div>

            <SidebarAccount staff={staff} expanded={expanded} onLogout={onLogout} />
        </div>
    )
}
