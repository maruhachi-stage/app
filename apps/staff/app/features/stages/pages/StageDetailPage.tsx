import arrowBackIcon from '@material-symbols/svg-400/outlined/arrow_back.svg?raw'
import editIcon from '@material-symbols/svg-400/outlined/edit.svg?raw'
import { Button } from 'material/react'
import { FiCalendar, FiFilm, FiUsers } from 'react-icons/fi'
import { useNavigate } from 'react-router'
import { AppCard } from '~/features/shared/components/AppCard'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { StageRelatedCarousel } from '~/features/stages/components/StageRelatedCarousel'
import {
    EMPTY_VALUE,
    STAGE_STATUS_LABEL,
    STAGE_TYPE_LABEL,
    stagePeriod,
    type Stage,
    type StageStatus,
} from '~/features/stages/model/stage'
import type { StageScreening } from '~/features/stages/model/stage-detail'

const typeIcon = {
    movie: FiFilm,
    stage: FiUsers,
    event: FiCalendar,
} as const

const statusTone: Record<StageStatus, 'success' | 'warning' | 'default'> = {
    now_showing: 'success',
    coming_soon: 'warning',
    ended: 'default',
}

/**
 * 種別ごとの詳細項目。配給・キャスト・劇団などは DB にまだ無いため「—」を出す
 * （編集できるのは監督・脚本・演出だけ。ほかの項目は DB に足すときに一緒に対応する）。
 */
function infoRows(stage: Stage): { label: string; value: string }[] {
    const value = (text: string | null) => text || EMPTY_VALUE
    if (stage.type === 'movie') {
        return [
            { label: '監督', value: value(stage.director) },
            { label: '配給', value: EMPTY_VALUE },
            { label: 'ジャンル', value: EMPTY_VALUE },
            { label: 'レーティング', value: EMPTY_VALUE },
            { label: 'キャスト', value: EMPTY_VALUE },
        ]
    }
    if (stage.type === 'stage') {
        return [
            { label: '脚本', value: value(stage.playwright) },
            { label: '演出', value: value(stage.director) },
            { label: '劇団', value: EMPTY_VALUE },
            { label: '年齢制限', value: EMPTY_VALUE },
            { label: 'キャスト', value: EMPTY_VALUE },
        ]
    }
    return [
        { label: '主催', value: EMPTY_VALUE },
        { label: 'カテゴリ', value: EMPTY_VALUE },
        { label: '出演者', value: EMPTY_VALUE },
    ]
}

/** ポスター・タイトル・基本情報。 */
function StageHero({ stage, code }: { stage: Stage; code: string }) {
    const Icon = typeIcon[stage.type]

    return (
        <div className="grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
            {stage.thumbnailUrl ? (
                <img
                    src={stage.thumbnailUrl}
                    alt={`${stage.title}のポスター`}
                    className="mx-auto aspect-[3/4] w-full max-w-[200px] rounded-m3-lg object-cover sm:mx-0 sm:max-w-none"
                />
            ) : (
                <div className="mx-auto flex aspect-[3/4] w-full max-w-[200px] flex-col items-center justify-center gap-2 rounded-m3-lg bg-admin-muted text-admin-muted-foreground sm:mx-0 sm:max-w-none">
                    <Icon className="text-3xl" aria-hidden />
                    <span className="text-xs font-bold">ポスター未登録</span>
                </div>
            )}
            <div className="space-y-4">
                <div>
                    <p className="text-xs font-black text-admin-muted-foreground">
                        {STAGE_TYPE_LABEL[stage.type]} ・ ステージ番号 {code}
                    </p>
                    <h1 className="mt-1 text-3xl font-black">{stage.title}</h1>
                </div>
                <div className="flex flex-wrap gap-2">
                    <StatusBadge tone={statusTone[stage.status]}>
                        {STAGE_STATUS_LABEL[stage.status]}
                    </StatusBadge>
                    {stage.tags.map((tag) => (
                        <StatusBadge key={tag}>{tag}</StatusBadge>
                    ))}
                </div>
                <dl className="grid max-w-md grid-cols-[5rem_1fr] gap-y-2 text-sm">
                    <dt className="font-bold text-admin-muted-foreground">公開期間</dt>
                    <dd className="font-black">{stagePeriod(stage)}</dd>
                    <dt className="font-bold text-admin-muted-foreground">上映時間</dt>
                    <dd className="font-black">{stage.durationMin}分</dd>
                </dl>
                <p className="max-w-2xl text-sm leading-relaxed text-admin-muted-foreground">
                    {stage.description}
                </p>
            </div>
        </div>
    )
}

/** 上映スケジュール（スクリーン・時間・満席率）。 */
function ScreeningCard({ screenings }: { screenings: readonly StageScreening[] }) {
    return (
        <AppCard>
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-lg font-black">上映スケジュール</h2>
                <span className="text-xs font-bold text-admin-muted-foreground">満席率</span>
            </div>
            {screenings.length === 0 ? (
                <p className="mt-4 text-sm font-bold text-admin-muted-foreground">
                    上映予定はありません。
                </p>
            ) : (
                <ul className="mt-2 space-y-1">
                    {screenings.map((screening) => (
                        <li
                            key={screening.id}
                            className="flex items-center justify-between gap-4 rounded-m3-sm px-2 py-3"
                        >
                            <div>
                                <p className="font-black">{screening.screen}</p>
                                <p className="text-xs font-bold text-admin-muted-foreground">
                                    {screening.time}
                                </p>
                            </div>
                            <StatusBadge tone={screening.rate > 80 ? 'danger' : 'success'}>
                                {screening.rate}%
                            </StatusBadge>
                        </li>
                    ))}
                </ul>
            )}
        </AppCard>
    )
}

/** 作品詳細。ポスター・基本情報・作品情報・上映スケジュール・関連作品を並べる。 */
export function StageDetailPage({
    stage,
    code,
    screenings,
    related,
    onEdit,
}: {
    stage: Stage
    code: string
    screenings: readonly StageScreening[]
    related: readonly Stage[]
    /** 編集できないときは渡さない */
    onEdit?: () => void
}) {
    const navigate = useNavigate()
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <Button
                    variant="text"
                    icon={iconMarkup(arrowBackIcon)}
                    onClick={() => navigate('/stages')}
                >
                    ステージ一覧へ
                </Button>
                {onEdit && (
                    <Button variant="filled" icon={iconMarkup(editIcon)} onClick={onEdit}>
                        編集
                    </Button>
                )}
            </div>

            <StageHero stage={stage} code={code} />

            <div className="grid gap-6 lg:grid-cols-2">
                <AppCard>
                    <h2 className="text-lg font-black">作品情報</h2>
                    <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-y-3 text-sm">
                        {infoRows(stage).map((row) => (
                            <div key={row.label} className="contents">
                                <dt className="font-bold text-admin-muted-foreground">
                                    {row.label}
                                </dt>
                                <dd className="font-bold">{row.value}</dd>
                            </div>
                        ))}
                    </dl>
                </AppCard>
                <ScreeningCard screenings={screenings} />
            </div>

            {related.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-lg font-black">関連作品</h2>
                    <StageRelatedCarousel stages={related} />
                </section>
            )}
        </div>
    )
}
