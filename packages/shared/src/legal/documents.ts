import { marketingConsent, privacyConsent } from './consents'
import { LEGAL_OPERATOR, effectiveDateText, effectiveDateText14 } from './operator'
import { paidTerms } from './paid-terms'
import { privacyPolicy } from './privacy-policy'
import { renderLegal } from './surface'
import { termsOfService } from './terms-of-service'
import { privacyPolicy as privacyPolicy14 } from './v1-4/privacy-policy'
import { marketingConsent as marketingConsent14, privacyConsent as privacyConsent14 } from './v1-4/consents'
import { termsOfService as termsOfService14 } from './v1-4/terms-of-service'
import type { LegalBlock, LegalDocument, LegalDocumentKey, LegalOperator, LegalSurface } from './types'

export const legalDocuments = (operator: LegalOperator, surface: LegalSurface = 'web'): Record<LegalDocumentKey, LegalDocument> => ({
  termsOfService: renderLegal(termsOfService(operator), surface, operator),
  privacyPolicy: renderLegal(privacyPolicy(operator), surface, operator),
  privacyConsent: renderLegal(privacyConsent, surface, operator),
  marketingConsent: renderLegal(marketingConsent, surface, operator),
  paidTerms: renderLegal(paidTerms(operator), surface, operator),
})

export const LEGAL_DOCUMENTS = legalDocuments(LEGAL_OPERATOR)

// 1.4 is not published yet. LEGAL_VERSION stays 1.3 until every client reads the current version from the server, so 1.4 comes only from here.
export const legalDocuments14 = (effectiveDate: string | null, operator: LegalOperator = LEGAL_OPERATOR, surface: LegalSurface = 'web'): Record<LegalDocumentKey, LegalDocument> => ({
  ...legalDocuments(operator, surface),
  termsOfService: renderLegal(termsOfService14(operator, effectiveDate), surface, operator),
  privacyPolicy: renderLegal(privacyPolicy14(operator, effectiveDate), surface, operator),
  privacyConsent: renderLegal(privacyConsent14(effectiveDate), surface, operator),
  marketingConsent: renderLegal(marketingConsent14(effectiveDate), surface, operator),
})

export const legalEffectiveLabel = (document: LegalDocument) =>
  `시행일 ${document.version === '1.4' ? effectiveDateText14(document.effectiveDate) : effectiveDateText(document.effectiveDate)} · 버전 ${document.version}`

const cell = (text: string) => text.replaceAll('|', '\\|')

const blockMarkdown = (block: LegalBlock) => {
  if (block.kind === 'paragraph') return block.text
  if (block.kind === 'list') return block.items.map((item, index) => `${block.ordered ? `${index + 1}.` : '-'} ${item}`).join('\n')
  const row = (cells: readonly string[]) => `| ${cells.map(cell).join(' | ')} |`
  return [row(block.columns), row(block.columns.map(() => '---')), ...block.rows.map(row)].join('\n')
}

export const legalMarkdown = (document: LegalDocument) =>
  [
    `# ${document.title}`,
    legalEffectiveLabel(document),
    ...document.intro.map(blockMarkdown),
    ...document.articles.flatMap((article) => [`## ${article.heading}`, ...article.blocks.map(blockMarkdown)]),
  ].join('\n\n') + '\n'
