import arrowBackIcon from '@material-symbols/svg-400/outlined/arrow_back.svg?raw'
import { Button, List, ListItem } from 'material/react'
import { useNavigate } from 'react-router'
import { MemberFieldList } from '~/features/members/components/MemberFieldList'
import { MemberUsageList } from '~/features/members/components/MemberUsageList'
import { MEMBER_STATUS_LABELS, type Member } from '~/features/members/model/member'
import type { MemberFieldKey } from '~/features/members/model/member-field'
import { SectionHeader } from '~/features/shared/components/PageHeader'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { iconMarkup } from '~/features/shared/model/icon-markup'

/** 会員詳細。基本情報は行ごとに編集でき、利用状況と予約履歴を下に積む。 */
export function MemberDetailPage({
    member,
    onEditField,
}: {
    member: Member
    onEditField: (key: MemberFieldKey) => void
}) {
    const navigate = useNavigate()

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <Button
                variant="text"
                icon={iconMarkup(arrowBackIcon)}
                onClick={() => navigate('/members')}
            >
                会員一覧へ
            </Button>

            <header>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <h1 className="text-2xl font-black tracking-tight">{member.name}</h1>
                    <span className="text-sm font-bold text-admin-muted-foreground">
                        {member.kana}
                    </span>
                    <StatusBadge tone={member.status === 'active' ? 'success' : 'danger'}>
                        {MEMBER_STATUS_LABELS[member.status]}
                    </StatusBadge>
                </div>
                <p className="mt-1 text-sm font-bold text-admin-muted-foreground">
                    会員番号 {member.id}
                </p>
            </header>

            <section>
                <SectionHeader title="基本情報" />
                <MemberFieldList member={member} onEdit={onEditField} />
            </section>

            <section>
                <SectionHeader title="利用状況" />
                <MemberUsageList member={member} />
            </section>

            <section>
                <SectionHeader title="予約履歴" />
                <List
                    variant="segmented"
                    tone="surface-container"
                    aria-label="予約履歴"
                    selection="none"
                >
                    <ListItem
                        value="empty"
                        headline="予約履歴はまだありません"
                        supportingText="会員と予約を紐づけたら、ここに履歴が並びます"
                    />
                </List>
            </section>
        </div>
    )
}
