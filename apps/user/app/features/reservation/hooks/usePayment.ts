import { useState } from 'react'
import { useReservationFlow } from '~/features/reservation/hooks/useReservationFlow'

type PaymentErrors = { cardNo?: string; expiry?: string; cvv?: string }

export function usePayment() {
    const { setPaymentCard } = useReservationFlow()
    const [cardNo, setCardNo] = useState('')
    const [expiry, setExpiry] = useState('')
    const [cvv, setCvv] = useState('')
    // 入力検証は未実装のため、errors は常に空で返す
    const errors: PaymentErrors = {}

    function submit(): boolean {
        setPaymentCard({ cardNo, expiry, cvv })
        return true
    }

    return { cardNo, setCardNo, expiry, setExpiry, cvv, setCvv, errors, submit }
}
