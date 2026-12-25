import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { brandColor, fileSize, monthDay, registerBrandColors } from '../index'
import { BOARD_PALETTE } from '../brand-of'
import { registerMockBrandColors } from '../mock-brand'

const luminance = (hex: string) =>
  [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!, 0)

describe('brandColor', () => {
  it('picks the same board palette colour for the same key', () => {
    expect(brandColor('핀다')).toBe('#0C8296')
    expect(brandColor('u-42')).toBe(brandColor('u-42'))
    expect(brandColor('Push')).toBe('#BC3E0D')
  })

  it.each(BOARD_PALETTE)('keeps white text on %s readable at 4.5:1 or more', (color) => {
    expect(1.05 / (luminance(color) + 0.05)).toBeGreaterThanOrEqual(4.5)
  })

  it('lets a registered colour win over the pick for that exact key only', () => {
    registerBrandColors({ 'test-co': '#123456' })
    expect(brandColor('test-co')).toBe('#123456')
    expect(brandColor('test-co 주식회사')).not.toBe('#123456')
  })

  it('names no company or person in the shared code', () => {
    expect(readFileSync(new URL('../brand-of.ts', import.meta.url), 'utf8')).not.toMatch(/[가-힣]/)
    expect(readFileSync(new URL('../index.ts', import.meta.url), 'utf8')).not.toMatch(/mock/)
  })

  it('gives the mock companies the colours both the app and web boards draw', () => {
    registerMockBrandColors()
    expect(brandColor('모아페이')).toBe('#1F3A8A')
    expect(brandColor('파도AI')).toBe('#862E9C')
  })

  it('gives the mock people the avatar colours the app boards draw', () => {
    registerMockBrandColors()
    expect(brandColor('오지현')).toBe('#E8590C')
    expect(brandColor('정해린')).toBe('#D6336C')
    expect(brandColor('강민호')).toBe('#2F9E44')
  })
})

describe('fileSize', () => {
  it('uses the decimal sizes on the docs screen', () => {
    expect(fileSize(640_000)).toBe('640KB')
    expect(fileSize(1_900_000)).toBe('1.9MB')
    expect(fileSize(2_400_000)).toBe('2.4MB')
    expect(fileSize(8_100_000)).toBe('8.1MB')
  })
})

describe('monthDay', () => {
  it('reads the calendar date written in the string', () => {
    expect(monthDay('2026-11-03')).toBe('11월 3일')
    expect(monthDay('2026-10-20')).toBe('10월 20일')
    expect(monthDay('2026-10-12T09:00:00+09:00')).toBe('10월 12일')
    expect(monthDay('2026-09-28T09:00:00+09:00')).toBe('9월 28일')
    expect(monthDay('2026-10-20T15:00:00Z')).toBe('10월 20일')
    expect(monthDay(null)).toBeNull()
    expect(monthDay('nope')).toBeNull()
  })

  it('writes the month name in English', () => {
    expect(monthDay('2026-11-03', 'en')).toBe('Nov 3')
    expect(monthDay('2026-10-12T09:00:00+09:00', 'en')).toBe('Oct 12')
    expect(monthDay(null, 'en')).toBeNull()
  })
})
