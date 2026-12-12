import { Card } from 'material/react'
import { FiArrowLeft, FiCalendar, FiFilm, FiUsers } from 'react-icons/fi'
import { Link } from 'react-router'
import { Badge } from '~/components/ui/ManagementUi'
import { StageRelatedCarousel } from '~/features/stages/components/StageRelatedCarousel'
import {
    STAGE_STATUS_LABEL,
    STAGE_TYPE_LABEL,
    stagePeriod,
    type Stage,
    type StageStatus,
} from '~/features/stages/model/stage'

const typeIcon = {
    movie: FiFilm,
    stage: FiUsers,
    event: FiCalendar,
} as const

export type Screening = {
    id: number
    screen: string
    time: string
    rate: number
}

const statusTone: Record<StageStatus, 'success' | 'warning' | 'default'> = {
    now_showing: 'success',
    coming_soon: 'warning',
    ended: 'default',
}

/** 種別ごとの詳細項目。 */
function infoRows(stage: Stage): { label: string; value: string }[] {
    if (stage.type === 'movie') {
        return [
            { label: '監督', value: stage.detail.director },
            { label: '配給', value: stage.detail.distributor },
            { label: 'ジャンル', value: stage.detail.genre },
            { label: 'レーティング', value: stage.detail.rating },
            { label: 'キャスト', value: stage.detail.cast.join('、') },
        ]
    }
    if (stage.type === 'stage') {
        return [
            { label: '脚本', value: stage.detail.playwright },
            { label: '演出', value: stage.detail.director },
            { label: '劇団', value: stage.detail.troupe },
            { label: '年齢制限', value: stage.detail.ageRestriction },
            { label: 'キャスト', value: stage.detail.cast.join('、') },
        ]
    }
    return [
        { label: '主催', value: stage.detail.organizer },
        { label: 'カテゴリ', value: stage.detail.category },
        { label: '出演者', value: stage.detail.performers.join('、') },
    ]
}

/** タイトル横に並べる短いタグ。 */
function tagLabels(stage: Stage): string[] {
    if (stage.type === 'movie') return [stage.detail.genre, stage.detail.rating]
    if (stage.type === 'stage') return [stage.detail.ageRestriction]
    return [stage.detail.category]
}

/** ポスター・タイトル・基本情報。 */
function StageHero({ stage, code }: { stage: Stage; code: string }) {
    const Icon = typeIcon[stage.type]

    return (
        <div className="grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
            <div className="mx-auto flex aspect-[3/4] w-full max-w-[200px] flex-col items-center justify-center gap-2 rounded-2xl bg-admin-muted text-admin-muted-foreground sm:mx-0 sm:max-w-none">
                <Icon className="text-3xl" aria-hidden />
                <span className="text-xs font-bold">ポスター未登録</span>
            </div>
            <div className="space-y-4">
                <div>
                    <p className="text-xs font-black text-admin-muted-foreground">
                        {STAGE_TYPE_LABEL[stage.type]} ・ ステージ番号 {code}
                    </p>
                    <h1 className="mt-1 text-3xl font-black">{stage.title}</h1>
                    <p className="mt-1 text-sm font-bold text-admin-muted-foreground">
                        {stage.reading}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Badge tone={statusTone[stage.status]}>
                        {STAGE_STATUS_LABEL[stage.status]}
                    </Badge>
                    {tagLabels(stage).map((label) => (
                        <Badge key={label}>{label}</Badge>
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
function ScreeningCard({ screenings }: { screenings: readonly Screening[] }) {
    return (
        <Card variant="filled" className="p-5">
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
                            className="flex items-center justify-between gap-4 rounded-lg px-2 py-3"
                        >
                            <div>
                                <p className="font-black">{screening.screen}</p>
                                <p className="text-xs font-bold text-admin-muted-foreground">
                                    {screening.time}
                                </p>
                            </div>
                            <Badge tone={screening.rate > 80 ? 'danger' : 'success'}>
                                {screening.rate}%
                            </Badge>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    )
}

/** 作品詳細。ポスター・基本情報・作品情報・上映スケジュール・関連作品を並べる。 */
export function StageDetailPage({
    stage,
    code,
    screenings,
    related,
}: {
    stage: Stage
    code: string
    screenings: readonly Screening[]
    related: readonly Stage[]
}) {
    return (
        <div className="space-y-6">
            <Link
                to="/stages"
                className="inline-flex items-center gap-2 text-sm font-bold text-admin-muted-foreground hover:text-admin-foreground"
            >
                <FiArrowLeft aria-hidden /> ステージ一覧へ
            </Link>

            <StageHero stage={stage} code={code} />

            <div className="grid gap-6 lg:grid-cols-2">
                <Card variant="filled" className="p-5">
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
                </Card>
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
