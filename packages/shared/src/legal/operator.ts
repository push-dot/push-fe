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

const orBlank = (value: string, label: string) => value.trim() || `[${label}]`

const COLUMNS = ['항목', '내용'] as const

// The API servers run on Cloudflare Workers and the AI server on a Hostinger VPS.
const HOSTING_PROVIDERS = 'Cloudflare, Inc., HOSTINGER PTE LTD'

export const operatorBlocks = (operator: LegalOperator): LegalBlock[] =>
  operator.kind === 'individual'
    ? [
        { kind: 'paragraph', text: '서비스는 다음 운영자가 운영합니다.' },
        {
          kind: 'table',
          columns: COLUMNS,
          rows: [
            ['운영자 구분', '개인'],
            ['성명', orBlank(operator.displayName, '성명')],
            ['이메일', orBlank(operator.contactEmail, '이메일')],
          ],
        },
        {
          kind: 'paragraph',
          text: '운영자는 사업자 등록을 하지 않은 개인입니다. 운영자는 사업자 등록과 통신판매업 신고를 마친 뒤에 유료 서비스의 결제를 받으며, 그때 상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 주소, 전화번호를 이 조에 표시합니다.',
        },
      ]
    : [
        { kind: 'paragraph', text: '서비스는 다음 운영자가 운영합니다.' },
        {
          kind: 'table',
          columns: COLUMNS,
          rows: [
            ['상호', orBlank(operator.tradeName, '상호')],
            ['대표자', orBlank(operator.representative, '대표자')],
            ['사업자등록번호', orBlank(operator.businessNumber, '사업자등록번호')],
            ['통신판매업 신고번호', orBlank(operator.mailOrderNumber, '통신판매업 신고번호')],
            ['주소', orBlank(operator.address, '주소')],
            ['전화번호', orBlank(operator.phone, '전화번호')],
            ['이메일', orBlank(operator.contactEmail, '이메일')],
            ['호스팅서비스 제공자', HOSTING_PROVIDERS],
          ],
        },
      ]

export const privacyOfficerBlocks = (operator: LegalOperator): LegalBlock[] =>
  operator.kind === 'individual'
    ? [
        {
          kind: 'paragraph',
          text: '운영자는 개인으로서 개인정보 보호책임자 업무를 직접 맡습니다. 개인정보 처리에 관한 문의, 불만, 피해 구제, 권리 행사 요청은 아래로 보내 주세요.',
        },
        {
          kind: 'table',
          columns: COLUMNS,
          rows: [
            ['개인정보 보호책임자', `${orBlank(operator.displayName, '성명')} (운영자)`],
            ...(operator.phone?.trim() ? [['전화번호', operator.phone.trim()]] : []),
            ['이메일', orBlank(operator.contactEmail, '이메일')],
          ],
        },
      ]
    : [
        {
          kind: 'paragraph',
          text: '운영자는 개인정보 처리에 관한 업무를 총괄하는 개인정보 보호책임자를 다음과 같이 지정합니다. 개인정보 처리에 관한 문의, 불만, 피해 구제, 권리 행사 요청은 아래로 보내 주세요.',
        },
        {
          kind: 'table',
          columns: COLUMNS,
          rows: [
            ['개인정보 보호책임자', orBlank(operator.privacyOfficer, '개인정보 보호책임자')],
            ['전화번호', orBlank(operator.phone, '전화번호')],
            ['이메일', orBlank(operator.contactEmail, '이메일')],
          ],
        },
      ]
