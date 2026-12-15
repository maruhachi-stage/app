import { Card } from 'material/react'
import type { ReactNode } from 'react'

/** M3 の filled Card。枠線は使わず、面の色で区切る。 */
export function AppCard({
    children,
    className = 'p-5',
}: {
    children: ReactNode
    className?: string
}) {
    return (
        <Card variant="filled" className={className}>
            {children}
        </Card>
    )
}

/** 数値を大きく見せるカード。 */
export function Kpi({ label, value, detail }: { label: string; value: string; detail?: string }) {
    return (
        <AppCard>
            <p className="text-xs font-black text-admin-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-black">{value}</p>
            {detail && (
                <p className="mt-1 text-xs font-bold text-admin-muted-foreground">{detail}</p>
            )}
        </AppCard>
    )
}
