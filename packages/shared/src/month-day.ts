import { MONTH_NAMES_EN, type CopyLocale } from './copy-locale'

const FORMAT: Record<CopyLocale, (month: number, day: number) => string> = {
  ko: (month, day) => `${month}월 ${day}일`,
  en: (month, day) => `${MONTH_NAMES_EN[month - 1]} ${day}`,
}

export const monthDay = (iso: string | null, locale: CopyLocale = 'ko') => {
  if (!iso) return null
  const [, month, day] = iso.slice(0, 10).split('-').map(Number)
  if (!month || !day) return null
  return FORMAT[locale](month, day)
}
