import arrowBackIcon from '@material-symbols/svg-400/outlined/arrow_back.svg?raw'
import { Button } from 'material/react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { MemberFieldList } from '~/features/members/components/MemberFieldList'
import { MEMBER_STATUS_LABELS, type Member } from '~/features/members/model/member'
import type { MemberFieldKey } from '~/features/members/model/member-field'
import { AppCard } from '~/features/shared/components/AppCard'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { formatDate } from '~/features/shared/lib/format'
import { iconMarkup } from '~/features/shared/model/icon-markup'

/** 会員詳細。基本情報は行ごとに編集でき、利用状況と予約履歴を並べる。 */
export function MemberDetailPage({
    member,
    onEditField,
}: {
    member: Member
    onEditField: (key: MemberFieldKey) => void
}) {
    const navigate = useNavigate()

    return (
        <div className="space-y-6">
            <div>
                <Button
                    variant="text"
                    icon={iconMarkup(arrowBackIcon)}
                    onClick={() => navigate('/members')}
                >
                    会員一覧へ
                </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <h1 className="text-3xl font-black">{member.name}</h1>
                <span className="text-sm font-bold text-admin-muted-foreground">{member.kana}</span>
                <StatusBadge tone={member.status === 'active' ? 'success' : 'danger'}>
                    {MEMBER_STATUS_LABELS[member.status]}
                </StatusBadge>
            </div>
            <p className="text-sm font-bold text-admin-muted-foreground">会員番号 {member.id}</p>

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <AppCard>
                    <h2 className="text-lg font-black">基本情報</h2>
                    <p className="mt-1 text-xs font-bold text-admin-muted-foreground">
                        行を選ぶとその項目だけ編集できます
                    </p>
                    <MemberFieldList member={member} onEdit={onEditField} />
                </AppCard>

                <div className="space-y-6">
                    <AppCard>
                        <h2 className="text-lg font-black">利用状況</h2>
                        <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-y-3 text-sm">
                            <Row label="登録日">{formatDate(member.registeredAt)}</Row>
                            <Row label="最終予約日">
                                {member.lastReservedAt ? formatDate(member.lastReservedAt) : '—'}
                            </Row>
                            <Row label="予約回数">{member.reservationCount}回</Row>
                        </dl>
                    </AppCard>

                    <AppCard>
                        <h2 className="text-lg font-black">予約履歴</h2>
                        <p className="mt-3 text-sm font-bold text-admin-muted-foreground">
                            予約と会員を紐づける
                            API（予約への会員IDの追加）ができたら、ここに履歴を並べます。
                        </p>
                    </AppCard>
                </div>
            </div>
        </div>
    )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <>
            <dt className="font-bold text-admin-muted-foreground">{label}</dt>
            <dd className="font-bold">{children}</dd>
        </>
    )
}
