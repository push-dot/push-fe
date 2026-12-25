import { WORK_CONDITION_LABELS, WORK_CONDITION_REMOTE_FLAG } from './catalogs'

const textOf = (key: string, value: unknown) => {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'boolean') return value ? '가능' : '불가'
  if (value == null || typeof value === 'object') return ''
  const text = String(value)
  return key === 'internMonths' && /^\d+$/.test(text) ? `${text}개월` : text
}

const labelOf = (key: string, value: unknown) => {
  if (key === 'remote' && typeof value === 'boolean') return WORK_CONDITION_REMOTE_FLAG
  return WORK_CONDITION_LABELS[key] ?? (/[가-힣]/.test(key) ? key : '')
}

export const workConditionLines = (w: unknown): string[] => {
  if (Array.isArray(w)) return w.map(String)
  if (!w || typeof w !== 'object') return []
  return Object.entries(w).flatMap(([key, value]) => {
    const text = textOf(key, value)
    const label = labelOf(key, value)
    if (!text || (!label && typeof value === 'boolean')) return []
    return [label ? `${label} · ${text}` : text]
  })
}
