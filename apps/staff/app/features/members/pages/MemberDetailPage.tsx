import arrowBackIcon from '@material-symbols/svg-400/outlined/arrow_back.svg?raw'
import { Button, List, ListItem } from 'material/react'
import { useNavigate } from 'react-router'
import { MemberFieldList } from '~/features/members/components/MemberFieldList'
import { MemberUsageList } from '~/features/members/components/MemberUsageList'
import { MEMBER_STATUS_LABELS, type Member } from '~/features/members/model/member'
import type { MemberFieldKey } from '~/features/members/model/member-field'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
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
                <section>
                    <h2 className="text-lg font-black">基本情報</h2>
                    <p className="mt-1 text-xs font-bold text-admin-muted-foreground">
                        行を選ぶとその項目だけ編集できます
                    </p>
                    <MemberFieldList member={member} onEdit={onEditField} />
                </section>

                <div className="space-y-6">
                    <section>
                        <h2 className="text-lg font-black">利用状況</h2>
                        <MemberUsageList member={member} />
                    </section>

                    <section>
                        <h2 className="text-lg font-black">予約履歴</h2>
                        <List
                            className="mt-2"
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
            </div>
        </div>
    )
}
