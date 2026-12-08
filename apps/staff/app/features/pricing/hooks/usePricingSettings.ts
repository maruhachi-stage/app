import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getPricingSettings } from '~/features/pricing/api/get-pricing-settings'
import {
    createTicketPrice,
    validatePricing,
    type MerchandisePrice,
    type PricingSettings,
    type ServiceDay,
    type Surcharge,
    type TicketPrice,
} from '~/features/pricing/model/pricing'
import { MOCK_NOTICE } from '~/features/shared/model/mock-notice'

function toErrorMessage(cause: unknown): string {
    return cause instanceof Error ? cause.message : '料金設定の読み込みに失敗しました'
}

export function usePricingSettings() {
    const [saved, setSaved] = useState<PricingSettings | null>(null)
    const [draft, setDraft] = useState<PricingSettings | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const newTicketSeq = useRef(0)

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する。
    // 初期値が loading=true / error='' なので、mount 時に loading / error を戻す必要はない。
    const fetchPricingSettings = useCallback(
        () =>
            getPricingSettings()
                .then((settings) => {
                    setSaved(settings)
                    setDraft(structuredClone(settings))
                })
                .catch((cause) => setError(toErrorMessage(cause)))
                .finally(() => setLoading(false)),
        [],
    )

    useEffect(() => {
        void fetchPricingSettings()
    }, [fetchPricingSettings])

    // 利用者操作による再読み込みは、読み込み中の表示に戻してから取得をやり直す
    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        await fetchPricingSettings()
    }, [fetchPricingSettings])

    const update = (change: (current: PricingSettings) => PricingSettings) =>
        setDraft((current) => (current ? change(current) : current))

    const updateTicket = (id: string, patch: Partial<TicketPrice>) =>
        update((s) => ({
            ...s,
            tickets: s.tickets.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }))

    const addTicket = () => {
        newTicketSeq.current += 1
        const ticket = createTicketPrice(`new-${newTicketSeq.current}`)
        update((s) => ({ ...s, tickets: [...s.tickets, ticket] }))
    }

    const removeTicket = (id: string) =>
        update((s) => ({ ...s, tickets: s.tickets.filter((t) => t.id !== id) }))

    const updateSurcharge = (id: string, patch: Partial<Surcharge>) =>
        update((s) => ({
            ...s,
            surcharges: s.surcharges.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }))

    const updateServiceDay = (id: string, patch: Partial<ServiceDay>) =>
        update((s) => ({
            ...s,
            serviceDays: s.serviceDays.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }))

    const updateMerchandise = (code: string, patch: Partial<MerchandisePrice>) =>
        update((s) => ({
            ...s,
            merchandise: s.merchandise.map((x) => (x.code === code ? { ...x, ...patch } : x)),
        }))

    const setEffectiveFrom = (effectiveFrom: string) => update((s) => ({ ...s, effectiveFrom }))

    const changed = useMemo(
        () => !!saved && !!draft && JSON.stringify(saved) !== JSON.stringify(draft),
        [saved, draft],
    )
    const errors = useMemo(() => (draft ? validatePricing(draft) : []), [draft])

    function reset() {
        if (saved) setDraft(structuredClone(saved))
        setNotice('')
    }

    function save() {
        if (!draft || errors.length > 0) return
        setSaved(structuredClone(draft))
        setNotice(`料金設定を更新しました。${MOCK_NOTICE}`)
    }

    return {
        loading,
        error,
        reload,
        draft,
        changed,
        errors,
        notice,
        notify: setNotice,
        updateTicket,
        addTicket,
        removeTicket,
        updateSurcharge,
        updateServiceDay,
        updateMerchandise,
        setEffectiveFrom,
        reset,
        save,
    }
}
