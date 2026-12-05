import type { CopyLocale } from './copy-locale'

type Career = { careerMin: number; careerMax: number | null }

const COPY: Record<CopyLocale, { newcomer: string; range: (min: number, max: number) => string; atLeast: (min: number) => string }> = {
  ko: { newcomer: '신입', range: (min, max) => `${min}–${max}년`, atLeast: (min) => `${min}년+` },
  en: { newcomer: 'Entry level', range: (min, max) => `${min}–${max} yrs`, atLeast: (min) => `${min}+ yrs` },
}

export const careerLabel = (career: Career, locale: CopyLocale = 'ko') => {
  const c = COPY[locale]
  return career.careerMin === 0 && !career.careerMax ? c.newcomer : career.careerMax ? c.range(career.careerMin, career.careerMax) : c.atLeast(career.careerMin)
}

export const cardCareerLabel = (career: Career, locale: CopyLocale = 'ko') => {
  if (career.careerMin >= 10) return COPY[locale].atLeast(10)
  if (career.careerMin >= 7) return COPY[locale].atLeast(7)
  return careerLabel(career, locale)
}
