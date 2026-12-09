import type { ComponentType } from 'react'
import {
    FiCalendar,
    FiDollarSign,
    FiFilm,
    FiGrid,
    FiHome,
    FiMonitor,
    FiPackage,
    FiShield,
    FiTag,
    FiUser,
    FiUsers,
} from 'react-icons/fi'
import type { NavIconKey } from '~/features/shared/model/nav'

const ICONS: Record<NavIconKey, ComponentType<{ className?: string }>> = {
    home: FiHome,
    dashboard: FiMonitor,
    'seat-layout': FiGrid,
    film: FiFilm,
    calendar: FiCalendar,
    reservation: FiUsers,
    package: FiPackage,
    sales: FiDollarSign,
    pricing: FiTag,
    role: FiShield,
    user: FiUser,
}

export function NavIcon({ icon, className }: { icon: NavIconKey; className?: string }) {
    const Icon = ICONS[icon]
    return <Icon className={className} />
}
