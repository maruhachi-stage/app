import { FiPlus, FiTrash2 } from 'react-icons/fi'
import { Link } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { Notice } from '~/components/ui/Notice'
import { PageHeader, SectionHeader } from '~/components/ui/PageHeader'
import { PriceInput } from '~/features/pricing/components/PriceInput'
import { TICKET_PRICE_COLUMNS } from '~/features/pricing/model/pricing'
import { usePricingSettings } from '~/features/pricing/hooks/usePricingSettings'
import { adminMenuHref, findAdminMenu } from '~/features/shared/model/admin-menu'
import { MOCK_NOTICE } from '~/features/shared/model/mock-notice'

const merchandiseMenu = findAdminMenu('merchandise')

export function PricingPage() {
    const pricing = usePricingSettings()
    const { draft } = pricing

    const header = (
        <PageHeader
            title="料金設定"
            description="金額はすべて税込です。変更は「適用開始日」から反映されます。"
            actions={
                <button
                    type="button"
                    onClick={() => pricing.notify(`変更履歴は未実装です。${MOCK_NOTICE}`)}
                    className="text-link"
                >
                    変更履歴を見る
                </button>
            }
        />
    )

    if (pricing.loading)
        return (
            <>
                {header}
                <LoadingMessage />
            </>
        )
    if (pricing.error || !draft)
        return (
            <>
                {header}
                <ErrorMessage message={pricing.error} onRetry={pricing.reload} />
            </>
        )

    return (
        <>
            {header}
            <Notice message={pricing.notice} onClose={() => pricing.notify('')} />

            <section className="mb-12">
                <SectionHeader title="チケット基本料金" />
                <div className="admin-table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>券種</th>
                                <th>対象・条件</th>
                                {TICKET_PRICE_COLUMNS.map((column) => (
                                    <th key={column.key}>{column.label}</th>
                                ))}
                                <th className="w-10">
                                    <span className="sr-only">操作</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {draft.tickets.map((ticket) => {
                                const isNew = ticket.id.startsWith('new-')
                                const name = ticket.label || '新しい券種'
                                return (
                                    <tr key={ticket.id}>
                                        <td className="font-bold whitespace-nowrap">
                                            {isNew ? (
                                                <input
                                                    aria-label="券種名"
                                                    placeholder="券種名"
                                                    value={ticket.label}
                                                    onChange={(event) =>
                                                        pricing.updateTicket(ticket.id, {
                                                            label: event.target.value,
                                                        })
                                                    }
                                                    className="input h-10 w-40"
                                                />
                                            ) : (
                                                ticket.label
                                            )}
                                        </td>
                                        <td className="text-admin-muted-foreground">
                                            {isNew ? (
                                                <input
                                                    aria-label="対象・条件"
                                                    placeholder="対象・条件"
                                                    value={ticket.condition}
                                                    onChange={(event) =>
                                                        pricing.updateTicket(ticket.id, {
                                                            condition: event.target.value,
                                                        })
                                                    }
                                                    className="input h-10 w-52"
                                                />
                                            ) : (
                                                ticket.condition
                                            )}
                                        </td>
                                        {TICKET_PRICE_COLUMNS.map((column) => (
                                            <td key={column.key}>
                                                <PriceInput
                                                    label={`${name}の${column.label}料金`}
                                                    value={ticket[column.key]}
                                                    onChange={(value) =>
                                                        pricing.updateTicket(ticket.id, {
                                                            [column.key]: value,
                                                        })
                                                    }
                                                />
                                            </td>
                                        ))}
                                        <td>
                                            {isNew && (
                                                <button
                                                    type="button"
                                                    aria-label={`${name}を削除`}
                                                    onClick={() => pricing.removeTicket(ticket.id)}
                                                    className="grid size-8 place-items-center rounded-md text-admin-muted-foreground hover:bg-admin-muted hover:text-admin-danger"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
                <button
                    type="button"
                    onClick={pricing.addTicket}
                    className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-md border border-dashed border-admin-border px-4 text-sm hover:bg-admin-muted"
                >
                    <FiPlus />
                    券種を追加
                </button>
            </section>

            <div className="mb-12 grid gap-8 lg:grid-cols-2">
                <section>
                    <SectionHeader title="追加料金" />
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>項目</th>
                                    <th>加算額</th>
                                </tr>
                            </thead>
                            <tbody>
                                {draft.surcharges.map((surcharge) => (
                                    <tr key={surcharge.id}>
                                        <td>{surcharge.label}</td>
                                        <td>
                                            <PriceInput
                                                prefix="+¥"
                                                label={`${surcharge.label}の加算額`}
                                                value={surcharge.amount}
                                                onChange={(amount) =>
                                                    pricing.updateSurcharge(surcharge.id, {
                                                        amount,
                                                    })
                                                }
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section>
                    <SectionHeader title="サービス割引" />
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th className="w-12">有効</th>
                                    <th>名称</th>
                                    <th>条件</th>
                                    <th>料金</th>
                                </tr>
                            </thead>
                            <tbody>
                                {draft.serviceDays.map((day) => (
                                    <tr key={day.id}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                aria-label={`${day.name}を有効にする`}
                                                checked={day.enabled}
                                                onChange={(event) =>
                                                    pricing.updateServiceDay(day.id, {
                                                        enabled: event.target.checked,
                                                    })
                                                }
                                                className="size-4.5 cursor-pointer align-middle"
                                            />
                                        </td>
                                        <td className="whitespace-nowrap">{day.name}</td>
                                        <td className="text-admin-muted-foreground">
                                            {day.condition}
                                        </td>
                                        <td>
                                            <PriceInput
                                                label={`${day.name}の料金`}
                                                value={day.price}
                                                onChange={(price) =>
                                                    pricing.updateServiceDay(day.id, { price })
                                                }
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            <section className="mb-10">
                <SectionHeader
                    title="物販価格"
                    actions={
                        merchandiseMenu && (
                            <Link to={adminMenuHref(merchandiseMenu)} className="text-link">
                                在庫管理へ
                            </Link>
                        )
                    }
                />
                <div className="admin-table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>商品コード</th>
                                <th>商品名</th>
                                <th>カテゴリ</th>
                                <th>販売価格</th>
                                <th>セット割引</th>
                                <th className="text-center">販売中</th>
                            </tr>
                        </thead>
                        <tbody>
                            {draft.merchandise.map((item) => (
                                <tr key={item.code}>
                                    <td>{item.code}</td>
                                    <td className="whitespace-nowrap">{item.name}</td>
                                    <td>{item.category}</td>
                                    <td>
                                        <PriceInput
                                            label={`${item.name}の販売価格`}
                                            value={item.price}
                                            onChange={(price) =>
                                                pricing.updateMerchandise(item.code, { price })
                                            }
                                        />
                                    </td>
                                    <td className="text-admin-muted-foreground">
                                        {item.setDiscount}
                                    </td>
                                    <td className="text-center">
                                        <input
                                            type="checkbox"
                                            aria-label={`${item.name}を販売中にする`}
                                            checked={item.onSale}
                                            onChange={(event) =>
                                                pricing.updateMerchandise(item.code, {
                                                    onSale: event.target.checked,
                                                })
                                            }
                                            className="size-4.5 cursor-pointer align-middle"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Figma では画像の下が切れていたため補完した保存欄 */}
            <div className="sticky bottom-0 -mx-1 border-t border-admin-border bg-admin-canvas/95 px-1 py-4 backdrop-blur">
                {pricing.changed && pricing.errors.length > 0 && (
                    <ul className="mb-3 list-inside list-disc text-sm text-admin-danger">
                        {pricing.errors.map((message) => (
                            <li key={message}>{message}</li>
                        ))}
                    </ul>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-3 text-sm font-bold">
                        適用開始日
                        <input
                            type="date"
                            value={draft.effectiveFrom}
                            onChange={(event) => pricing.setEffectiveFrom(event.target.value)}
                            className="input h-10 w-44"
                        />
                    </label>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            disabled={!pricing.changed}
                            onClick={pricing.reset}
                            className="secondary-button"
                        >
                            元に戻す
                        </button>
                        <button
                            type="button"
                            disabled={!pricing.changed || pricing.errors.length > 0}
                            onClick={pricing.save}
                            className="primary-button"
                        >
                            変更を保存
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}
