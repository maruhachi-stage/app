import type { ScheduleSlot } from '~/features/schedules/domain/schedule'

export const dates: string[] = [
    '11/30 月',
    '12/1 火',
    '12/2 水',
    '12/3 木',
    '12/4 金',
    '12/5 土',
    '12/6 日',
]
export const slots: ScheduleSlot[] = [
    {
        id: 1,
        screen: 'SCREEN 1',
        title: '星降る夜の約束',
        time: '10:30〜12:38',
        left: 8,
        width: 25,
        rate: 72,
    },
    {
        id: 2,
        screen: 'SCREEN 1',
        title: '未来航路',
        time: '14:00〜15:52',
        left: 43,
        width: 23,
        rate: 38,
    },
    {
        id: 3,
        screen: 'SCREEN 2',
        title: '名古屋奇譚',
        time: '11:00〜13:25',
        left: 13,
        width: 29,
        rate: 91,
    },
    {
        id: 4,
        screen: 'SCREEN 2',
        title: '星降る夜の約束',
        time: '16:30〜18:38',
        left: 68,
        width: 25,
        rate: 64,
    },
    {
        id: 5,
        screen: 'SCREEN 3',
        title: '未来航路',
        time: '12:00〜13:52',
        left: 25,
        width: 23,
        rate: 48,
    },
]
