import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { LEGAL_DOCUMENTS_11, legalMarkdown } from '../index'

const PUBLISHED = [
  { document: LEGAL_DOCUMENTS_11.termsOfService, hash: '605cf351458261eeb69944fd38d5c321a6e6173fbe0d555e5d6cf6391e74a9a8' },
  { document: LEGAL_DOCUMENTS_11.privacyPolicy, hash: '8e1219872fb0d7b0f734112e3d80df6e9e69c9b3da03b0baab3f6d712b00f244' },
]

describe('legal documents 1.1', () => {
  it.each(PUBLISHED)('$document.key is the text of commit 2356db48 except for the date line', ({ document, hash }) => {
    const markdown = legalMarkdown(document)
    const dated = '\n시행일 2026년 12월 20일 · 버전 1.1\n'
    expect(markdown.split(dated)).toHaveLength(2)
    const published = markdown.replace(dated, '\n시행일 공개한 날 · 버전 1.1\n')
    expect(createHash('sha256').update(published).digest('hex')).toBe(hash)
  })
})
