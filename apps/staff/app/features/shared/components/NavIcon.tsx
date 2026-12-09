import type { ComponentType } from 'react'
import {
    MdCalendarMonth,
    MdConfirmationNumber,
    MdDashboard,
    MdFastfood,
    MdGroup,
    MdPayments,
    MdSettings,
    MdStorefront,
    MdTheaters,
} from 'react-icons/md'
import type { NavIconKey } from '~/features/shared/model/nav'

const ICONS: Record<NavIconKey, ComponentType<{ className?: string }>> = {
    dashboard: MdDashboard,
    ticket: MdConfirmationNumber,
    group: MdGroup,
    stage: MdTheaters,
    calendar: MdCalendarMonth,
    store: MdStorefront,
    food: MdFastfood,
    payments: MdPayments,
    settings: MdSettings,
}

export function NavIcon({ icon, className }: { icon: NavIconKey; className?: string }) {
    const Icon = ICONS[icon]
    return <Icon className={className} />
}
