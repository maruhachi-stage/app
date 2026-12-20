import addIcon from '@material-symbols/svg-400/outlined/add.svg?raw'
import deleteIcon from '@material-symbols/svg-400/outlined/delete.svg?raw'
import { Button, IconButton } from 'material/react'
import { useNavigate } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { PriceInput } from '~/features/pricing/components/PriceInput'
import { TICKET_PRICE_COLUMNS } from '~/features/pricing/model/pricing'
import { usePricingSettings } from '~/features/pricing/hooks/usePricingSettings'
import { Feedback } from '~/features/shared/components/Feedback'
import { CheckboxField, TextField } from '~/features/shared/components/FormFields'
import { PageHeader, SectionHeader } from '~/features/shared/components/PageHeader'
import { Table, td, th } from '~/features/shared/components/Table'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { findMenuItem } from '~/features/shared/model/menu'
import { MOCK_NOTICE } from '~/features/shared/model/mock-notice'

const merchandiseMenu = findMenuItem('merchandise')

export function PricingPage() {
    const navigate = useNavigate()
    const pricing = usePricingSettings()
    const { draft } = pricing

    const header = (
        <PageHeader
            title="料金"
            description="金額はすべて税込です。変更は「適用開始日」から反映されます。"
            actions={
                <Button
                    variant="text"
                    onClick={() => pricing.notify(`変更履歴は未実装です。${MOCK_NOTICE}`)}
                >
                    変更履歴を見る
                </Button>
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
            <Feedback message={pricing.notice} onClose={() => pricing.notify('')} />

            <section className="mb-12">
                <SectionHeader title="チケット基本料金" />
                <Table label="チケット基本料金">
                    <thead>
                        <tr>
                            <th className={th}>券種</th>
                            <th className={th}>対象・条件</th>
                            {TICKET_PRICE_COLUMNS.map((column) => (
                                <th key={column.key} className={th}>
                                    {column.label}
                                </th>
                            ))}
                            <th className={`${th} w-10`}>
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
                                    <td className={`${td} whitespace-nowrap`}>
                                        {isNew ? (
                                            <TextField
                                                ariaLabel="券種名"
                                                placeholder="券種名"
                                                value={ticket.label}
                                                onChange={(label) =>
                                                    pricing.updateTicket(ticket.id, { label })
                                                }
                                                className="w-40"
                                            />
                                        ) : (
                                            ticket.label
                                        )}
                                    </td>
                                    <td className={`${td} text-admin-muted-foreground`}>
                                        {isNew ? (
                                            <TextField
                                                ariaLabel="対象・条件"
                                                placeholder="対象・条件"
                                                value={ticket.condition}
                                                onChange={(condition) =>
                                                    pricing.updateTicket(ticket.id, {
                                                        condition,
                                                    })
                                                }
                                                className="w-52"
                                            />
                                        ) : (
                                            ticket.condition
                                        )}
                                    </td>
                                    {TICKET_PRICE_COLUMNS.map((column) => (
                                        <td key={column.key} className={td}>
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
                                    <td className={td}>
                                        {isNew && (
                                            <IconButton
                                                icon={iconMarkup(deleteIcon)}
                                                aria-label={`${name}を削除`}
                                                onClick={() => pricing.removeTicket(ticket.id)}
                                            />
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </Table>
                <Button
                    variant="outlined"
                    icon={iconMarkup(addIcon)}
                    onClick={pricing.addTicket}
                    className="mt-3"
                >
                    券種を追加
                </Button>
            </section>

            <div className="mb-12 grid gap-8 lg:grid-cols-2">
                <section>
                    <SectionHeader title="追加料金" />
                    <Table label="追加料金">
                        <thead>
                            <tr>
                                <th className={th}>項目</th>
                                <th className={th}>加算額</th>
                            </tr>
                        </thead>
                        <tbody>
                            {draft.surcharges.map((surcharge) => (
                                <tr key={surcharge.id}>
                                    <td className={td}>{surcharge.label}</td>
                                    <td className={td}>
                                        <PriceInput
                                            prefix="+¥"
                                            label={`${surcharge.label}の加算額`}
                                            value={surcharge.amount}
                                            onChange={(amount) =>
                                                pricing.updateSurcharge(surcharge.id, { amount })
                                            }
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </section>

                <section>
                    <SectionHeader title="サービス割引" />
                    <Table label="サービス割引">
                        <thead>
                            <tr>
                                <th className={`${th} w-16`}>有効</th>
                                <th className={th}>名称</th>
                                <th className={th}>条件</th>
                                <th className={th}>料金</th>
                            </tr>
                        </thead>
                        <tbody>
                            {draft.serviceDays.map((day) => (
                                <tr key={day.id}>
                                    <td className={td}>
                                        <CheckboxField
                                            checked={day.enabled}
                                            ariaLabel={`${day.name}を有効にする`}
                                            onChange={(enabled) =>
                                                pricing.updateServiceDay(day.id, { enabled })
                                            }
                                        />
                                    </td>
                                    <td className={`${td} whitespace-nowrap`}>{day.name}</td>
                                    <td className={`${td} text-admin-muted-foreground`}>
                                        {day.condition}
                                    </td>
                                    <td className={td}>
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
                    </Table>
                </section>
            </div>

            <section className="mb-10">
                <SectionHeader
                    title="物販価格"
                    actions={
                        merchandiseMenu && (
                            <Button variant="text" onClick={() => navigate(merchandiseMenu.path)}>
                                在庫管理へ
                            </Button>
                        )
                    }
                />
                <Table label="物販価格">
                    <thead>
                        <tr>
                            <th className={th}>商品コード</th>
                            <th className={th}>商品名</th>
                            <th className={th}>カテゴリ</th>
                            <th className={th}>販売価格</th>
                            <th className={th}>セット割引</th>
                            <th className={`${th} text-center`}>販売中</th>
                        </tr>
                    </thead>
                    <tbody>
                        {draft.merchandise.map((item) => (
                            <tr key={item.code}>
                                <td className={td}>{item.code}</td>
                                <td className={`${td} whitespace-nowrap`}>{item.name}</td>
                                <td className={td}>{item.category}</td>
                                <td className={td}>
                                    <PriceInput
                                        label={`${item.name}の販売価格`}
                                        value={item.price}
                                        onChange={(price) =>
                                            pricing.updateMerchandise(item.code, { price })
                                        }
                                    />
                                </td>
                                <td className={`${td} text-admin-muted-foreground`}>
                                    {item.setDiscount}
                                </td>
                                <td className={`${td} text-center`}>
                                    <CheckboxField
                                        checked={item.onSale}
                                        ariaLabel={`${item.name}を販売中にする`}
                                        onChange={(onSale) =>
                                            pricing.updateMerchandise(item.code, { onSale })
                                        }
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </section>

            {/* Figma では画像の下が切れていたため補完した保存欄 */}
            <div className="sticky bottom-0 -mx-1 bg-admin-canvas px-1 py-4">
                {pricing.changed && pricing.errors.length > 0 && (
                    <ul className="mb-3 list-inside list-disc text-sm text-admin-danger">
                        {pricing.errors.map((message) => (
                            <li key={message}>{message}</li>
                        ))}
                    </ul>
                )}
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <TextField
                        type="date"
                        label="適用開始日"
                        value={draft.effectiveFrom}
                        onChange={pricing.setEffectiveFrom}
                        className="w-52"
                    />
                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="text"
                            disabled={!pricing.changed}
                            onClick={pricing.reset}
                        >
                            元に戻す
                        </Button>
                        <Button
                            type="button"
                            variant="filled"
                            disabled={!pricing.changed || pricing.errors.length > 0}
                            onClick={pricing.save}
                        >
                            変更を保存
                        </Button>
                    </div>
                </div>
            </div>
        </>
    )
}
