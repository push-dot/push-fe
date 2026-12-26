import type { LegalBlock, LegalOperator } from './types'

export const LEGAL_VERSION = '1.3'
// 머지일 + 30일, 머지 직전에 이 줄만 다시 계산.
export const LEGAL_EFFECTIVE_DATE: string | null = '2027-01-20'
// The version in force until LEGAL_EFFECTIVE_DATE, and the date it took effect.
export const LEGAL_PREVIOUS_VERSION = '1.1'
export const LEGAL_PREVIOUS_EFFECTIVE_DATE = '2026-12-20'
// The first published version, and the date it took effect.
export const LEGAL_FIRST_VERSION = '1.0'
export const LEGAL_FIRST_EFFECTIVE_DATE = '2026-11-09'

export const LEGAL_OPERATOR: LegalOperator = {
  kind: 'business',
  tradeName: '데브씨와이준',
  representative: '채영준',
  businessNumber: '488-29-02010',
  mailOrderNumber: '제2026-서울강서-3512호',
  address: '서울특별시 강서구 초록마을로 9-8 401호',
  phone: '010-5913-6475',
  contactEmail: 'support@push.devcyjoon.tech',
  privacyOfficer: '채영준 (대표)',
}

export const koreanDate = (iso: string) => {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number)
  return `${year}년 ${month}월 ${day}일`
}

export const effectiveDateText = (iso: string | null) => (iso ? koreanDate(iso) : '공개한 날')

const shiftDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10)

export const publicationDateText = (iso: string) => koreanDate(shiftDays(iso, -30))

export const LEGAL_CORRECTED_ON = '2026-12-25'

// The note that added the reading of uploaded documents to sections 7 and 8. The day of its release, Korean time.
export const LEGAL_DOCUMENT_READING_NOTED_ON = '2026-12-26'

export const correctionDates = (correctedOn: string) => ({ published: koreanDate(correctedOn), applied: koreanDate(shiftDays(correctedOn, 30)) })

export const effectiveDateText14 = (iso: string | null) => (iso ? koreanDate(iso) : '공개하고 30일 뒤')

export const businessLines = (operator: LegalOperator): readonly string[] =>
  operator.kind === 'business'
    ? [
        `상호 ${operator.tradeName}`,
        `대표자 ${operator.representative}`,
        `사업자등록번호 ${operator.businessNumber}`,
        `통신판매업 신고번호 ${operator.mailOrderNumber}`,
        `주소 ${operator.address}`,
        `대표전화 ${operator.phone}`,
        `이메일 ${operator.contactEmail}`,
        `호스팅서비스 제공자 ${HOSTING_PROVIDERS}`,
      ]
    : []

// The API servers run on Cloudflare Workers and the AI server on a Hostinger VPS.
export const HOSTING_PROVIDERS = 'Cloudflare, Inc., HOSTINGER PTE LTD'
