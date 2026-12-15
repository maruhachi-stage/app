import type { NavIconKey } from '~/features/shared/model/nav'
import calendarMonth from '@material-symbols/svg-400/outlined/calendar_month.svg?raw'
import confirmationNumber from '@material-symbols/svg-400/outlined/confirmation_number.svg?raw'
import dashboard from '@material-symbols/svg-400/outlined/dashboard.svg?raw'
import fastfood from '@material-symbols/svg-400/outlined/fastfood.svg?raw'
import group from '@material-symbols/svg-400/outlined/group.svg?raw'
import payments from '@material-symbols/svg-400/outlined/payments.svg?raw'
import settings from '@material-symbols/svg-400/outlined/settings.svg?raw'
import storefront from '@material-symbols/svg-400/outlined/storefront.svg?raw'
import theaters from '@material-symbols/svg-400/outlined/theaters.svg?raw'

/**
 * material の navigation-rail-item は `icon` に HTML マークアップ文字列を求める。
 * Material Symbols の SVG を Vite の `?raw` で文字列として読み込む。
 */
export const NAV_ICON_MARKUP: Record<NavIconKey, string> = {
    dashboard,
    ticket: confirmationNumber,
    group,
    stage: theaters,
    calendar: calendarMonth,
    store: storefront,
    food: fastfood,
    payments,
    settings,
}

/** IconButton 用（文字列マークアップが必要な箇所で使う）。 */
export const ACTION_ICON_MARKUP = {
    logout: '<svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" color="currentColor" style="color:currentColor" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="m17 7-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4z"></path></svg>',
    menu: '<svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" color="currentColor" style="color:currentColor" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="M3 18h18v-2H3zm0-5h18v-2H3zm0-7v2h18V6z"></path></svg>',
} as const
