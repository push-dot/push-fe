import { describe, expect, it } from 'vitest'
import { LEGAL_DOCUMENTS, LEGAL_EFFECTIVE_DATE, LEGAL_OPERATOR, LEGAL_VERSION, effectiveDateText, legalDocuments, legalEffectiveLabel, legalMarkdown, type LegalDocument, type LegalDocumentKey, type LegalOperator } from '../index'
import { LEGAL_CORRECTED_ON, correctionDates } from '../legal/operator'

const BUSINESS: LegalOperator = {
  kind: 'business',
  tradeName: '푸시랩',
  representative: '홍길동',
  businessNumber: '123-45-67890',
  mailOrderNumber: '2027-서울강남-0001',
  address: '서울특별시 강남구 테헤란로 1',
  phone: '02-0000-0000',
  contactEmail: 'support@push.devcyjoon.tech',
  privacyOfficer: '홍길동 (대표)',
}

const text = (document: LegalDocument) => legalMarkdown(document)

const APP_DOCUMENTS = legalDocuments(LEGAL_OPERATOR, 'app')
const SURFACES = [LEGAL_DOCUMENTS, APP_DOCUMENTS]

const APP_FORM: Record<string, string> = {
  '"에이전트"란': '"Bot"이란',
  에이전트가: 'Bot이',
  에이전트를: 'Bot을',
  에이전트는: 'Bot은',
  에이전트와: 'Bot과',
  에이전트로: 'Bot으로',
  에이전트: 'Bot',
}

const appWording = (web: string) =>
  web
    .replace('크롤러, 봇, 스크립트', '크롤러, 매크로, 스크립트')
    .replace('이 약관은 운영자가 제공하는', '이 약관은 운영자 데브씨와이준이 제공하는')
    .replace(/"에이전트"란|에이전트[가를는와로]?/g, (form) => APP_FORM[form])

describe('legal documents', () => {
  it.each(Object.values(LEGAL_DOCUMENTS))('$key matches the published markdown', async (document) => {
    await expect(legalMarkdown(document)).toMatchFileSnapshot(`../legal/md/${document.key}.md`)
  })

  it.each(Object.values(APP_DOCUMENTS))('$key matches the published app markdown', async (document) => {
    await expect(legalMarkdown(document)).toMatchFileSnapshot(`../legal/md/app/${document.key}.md`)
  })

  it('renders the web text when no surface is named', () => {
    expect(legalDocuments(LEGAL_OPERATOR)).toEqual(LEGAL_DOCUMENTS)
    expect(legalDocuments(LEGAL_OPERATOR, 'web')).toEqual(LEGAL_DOCUMENTS)
  })

  it('says Bot in the app with the particle Bot takes, and never 에이전트 or 봇', () => {
    for (const document of Object.values(APP_DOCUMENTS)) {
      expect(text(document)).not.toContain('에이전트')
      expect(text(document)).not.toContain('봇')
      expect(text(document)).not.toMatch(/Bot(가|를|는|와|로|란|나)/)
    }
    const terms = text(APP_DOCUMENTS.termsOfService)
    for (const form of ['"Bot"이란', 'Bot이', 'Bot을', 'Bot은', 'Bot과', 'Bot으로', '제9조 (Bot(AI) 이용)']) expect(terms).toContain(form)
  })

  it('names the operator 데브씨와이준 in 제1조 and the privacy officer table in the app, and not on the web', () => {
    const intro = (document: LegalDocument) => document.articles[0].blocks[0]
    expect(intro(APP_DOCUMENTS.termsOfService)).toEqual({ kind: 'paragraph', text: expect.stringContaining('이 약관은 운영자 데브씨와이준이 제공하는 Push 서비스') })
    expect(intro(LEGAL_DOCUMENTS.termsOfService)).toEqual({ kind: 'paragraph', text: expect.stringContaining('이 약관은 운영자가 제공하는 Push 서비스') })
    expect(text(APP_DOCUMENTS.termsOfService)).toContain('| 상호 | 데브씨와이준 |')
    expect(text(APP_DOCUMENTS.termsOfService)).toContain('| 사업자등록번호 | 488-29-02010 |')
    expect(text(APP_DOCUMENTS.privacyPolicy)).toContain('| 개인정보 보호책임자 | 채영준 (대표) |')
  })

  it('names a registered business by its trade name in the app', () => {
    expect(text(legalDocuments(BUSINESS, 'app').termsOfService)).toContain('이 약관은 운영자 푸시랩이 제공하는 Push 서비스')
    expect(text(legalDocuments(BUSINESS).termsOfService)).toContain('이 약관은 운영자가 제공하는 Push 서비스')
  })

  it('says 봇 on the web only for the forbidden tool, which takes another word in the app', () => {
    for (const document of Object.values(LEGAL_DOCUMENTS)) expect(text(document).replace('크롤러, 봇, 스크립트 같은 자동화된 수단', '')).not.toContain('봇')
    expect(text(LEGAL_DOCUMENTS.termsOfService)).toContain('크롤러, 봇, 스크립트 같은 자동화된 수단')
    expect(text(APP_DOCUMENTS.termsOfService)).toContain('크롤러, 매크로, 스크립트 같은 자동화된 수단')
  })

  it('differs between the app and the web only in the surface wording', () => {
    for (const key of Object.keys(LEGAL_DOCUMENTS) as LegalDocumentKey[]) expect(text(APP_DOCUMENTS[key])).toBe(appWording(text(LEGAL_DOCUMENTS[key])))
  })

  it('says 플랜 with the particle 플랜 takes and never 요금제, on both surfaces', () => {
    for (const documents of SURFACES) {
      for (const document of Object.values(documents)) {
        expect(text(document)).not.toContain('요금제')
        expect(text(document)).not.toMatch(/플랜(가|를|는|와|로|나)/)
      }
      const terms = text(documents.termsOfService)
      for (const form of ['제11조 (유료 서비스와 플랜)', '플랜은 다음과 같습니다', '플랜을 바꿀', '플랜이나 기기', '플랜과 관계없이', 'FREE 플랜으로 바뀝니다', '플랜마다']) expect(terms).toContain(form)
      expect(text(documents.privacyPolicy)).toContain('| 결제 | 플랜, 구독 상태와 기간')
    }
  })

  it('reads a page the user did not give only after the user allows it or chose 바로 실행, on both surfaces', () => {
    for (const documents of SURFACES) {
      const terms = text(documents.termsOfService)
      expect(terms).toContain('다만 이용자가 주지 않은 페이지는 이용자가 그 페이지나 그 사이트를 읽어도 된다고 허락한 뒤에만 읽으며, 이용자는 거절할 수 있습니다.')
      expect(terms).toMatch(/이용자가 (에이전트가|Bot이) 묻지 않고 실행하는 방식인 "바로 실행"을 고른 경우에는 그 선택을 허락으로 봅니다\./)
    }
  })

  it('says usage records outlive a deleted chat without its content, on both surfaces', () => {
    expect(text(LEGAL_DOCUMENTS.privacyPolicy)).toContain('에이전트의 사용 기록(쓴 모델, 처리한 분량)도 잔액 계산에 쓰므로, 이용자가 대화를 지운 뒤에도 대화 내용 없이 계정이 있는 동안 보관합니다.')
    expect(text(APP_DOCUMENTS.privacyPolicy)).toContain('Bot의 사용 기록(쓴 모델, 처리한 분량)도 잔액 계산에 쓰므로, 이용자가 대화를 지운 뒤에도 대화 내용 없이 계정이 있는 동안 보관합니다.')
  })

  it('names the real SMS path and the Push Bot data and entry rules, on both surfaces', () => {
    for (const documents of SURFACES) {
      const policy = text(documents.privacyPolicy)
      expect(policy).not.toContain('솔라피')
      expect(policy).toContain('| 네이버클라우드 주식회사 | 휴대폰 인증번호 문자 발송 |')
      expect(policy).toMatch(/\| 말레이시아 \| [^|]*휴대폰 번호와 인증 문자 내용\(인증번호\), AI 처리 서버의 운영 기록\([^|]*\) \|/)
      for (const row of ['기억 |', '| Push Bot 입장 |', '| Push Bot 입장과 초대 기록 |']) expect(policy).toContain(row)
      const terms = text(documents.termsOfService)
      expect(terms).not.toContain('휴대폰 번호로만 로그인')
      for (const rule of ['Push Bot 앱(iOS)', '처음 200명까지', '초대 링크 하나로 2명까지', '자기 초대 링크 하나로 2명까지', '대기명단에는 휴대폰 번호를 인증한 이용자만', '이미 Push에 가입한 이용자도', 'Push Bot에서도 Push 앱과 같은 방법으로 가입하고 로그인합니다', '로그인 방법(Google, Apple, GitHub 계정, 휴대폰 번호)과 관계없이 이 조건을 따릅니다', '유료 플랜을 구독 중인 이용자는 선착순이나 초대와 관계없이 바로 들어올 수 있으며, 구독이 끝나도 이미 들어온 계정은 Push Bot을 계속 쓸 수 있습니다', '운영자는 정한 시점에 제6항부터 제8항까지의 선착순, 초대, 대기명단 제한을 풀 수 있습니다', 'Push와 Push Bot에서 함께 탈퇴됩니다']) expect(terms).toContain(rule)
    }
  })

  it('counts invites by people, not links, on both surfaces', () => {
    for (const documents of SURFACES) {
      const terms = text(documents.termsOfService)
      const policy = text(documents.privacyPolicy)
      expect(terms).toContain('Push Bot에 들어온 이용자는 초대 링크 하나로 2명까지 들어올 수 있습니다. 초대받은 이용자도 자기 초대 링크 하나로 2명까지 들어올 수 있습니다.')
      for (const old of ['초대 링크를 2개', '링크로 들어온 이용자도 2개까지', '한 번만 쓸 수 있는 초대']) {
        expect(terms).not.toContain(old)
      }
      expect(policy).toContain('이용자가 만든 초대 링크 하나와 만든 시각, 그 링크의 사용 횟수(최대 2회)')
      expect(policy).not.toContain('남은 초대 수')
    }
  })

  it('never mentions the removed bot schedule, on both surfaces', () => {
    for (const documents of SURFACES) {
      for (const document of Object.values(documents)) expect(text(document)).not.toContain('예약')
      const policy = text(documents.privacyPolicy)
      expect(policy).toMatch(/\| (에이전트|Bot) 기억 \| 이용자가 지울 때까지\. 지운 기억을 다시 저장하지 않으려고 원문을 되돌릴 수 없게 바꾼 값만 30일 동안 남김\. 탈퇴하면 30일 뒤 지움 \| 이용자의 선택 \|/)
      expect(policy).toContain('기억한 내용을 반영한 답변, 동의한 경우 지난 대화를 찾아 답변 품질을 높이는 데 반영')
      expect(text(documents.privacyConsent)).toMatch(/\| 기능을 쓸 때 \| 허브 프로필, 서류, (에이전트|Bot) 대화와 기억, Push Bot 입장과 초대 기록/)
    }
  })

  it('starts 1.3 on the release day and keeps the change history, on both surfaces', () => {
    expect(LEGAL_VERSION).toBe('1.3')
    expect(LEGAL_EFFECTIVE_DATE).toBe('2027-01-20')
    expect(effectiveDateText(null)).toBe('공개한 날')
    for (const documents of SURFACES) {
      for (const document of Object.values(documents)) {
        expect(legalMarkdown(document)).toContain('시행일 2027년 1월 20일 · 버전 1.3')
        expect(legalMarkdown(document)).not.toContain('고지한 날부터 30일이 지난 날')
      }
      for (const key of ['privacyPolicy', 'termsOfService'] as const) {
        expect(text(documents[key])).toContain('| 1.0 | 2026년 11월 9일 | 처음 시행 |')
        expect(text(documents[key])).toMatch(/\| 1\.1 \| 2026년 12월 20일 \| [^|]*Push Bot/)
        expect(text(documents[key])).toMatch(/\| 1\.3 \| 2027년 1월 20일 \|/)
      }
      expect(text(documents.termsOfService)).toContain('이 약관은 2027년 1월 20일부터 시행합니다. 다만 공개한 날 이후 새로 가입하거나 처음 결제하는 이용자에게는 공개한 날부터 적용합니다.')
    }
  })

  it('uses one version and effective date for the three main documents', () => {
    for (const documents of SURFACES) {
      for (const key of ['termsOfService', 'privacyPolicy', 'paidTerms'] as const) {
        expect(documents[key].version).toBe(LEGAL_VERSION)
        expect(documents[key].effectiveDate).toBe(LEGAL_EFFECTIVE_DATE)
      }
    }
  })

  it('dates a document from the release day once LEGAL_EFFECTIVE_DATE is set', () => {
    expect(effectiveDateText('2027-01-05')).toBe('2027년 1월 5일')
    expect(legalEffectiveLabel({ ...LEGAL_DOCUMENTS.termsOfService, effectiveDate: '2027-01-05' })).toBe('시행일 2027년 1월 5일 · 버전 1.3')
  })

  it('keeps Stripe only for past payment records, on both surfaces', () => {
    for (const documents of SURFACES) {
      const policy = text(documents.privacyPolicy)
      expect(policy).toContain('| Stripe, Inc. | 예전에 Stripe로 한 기업 이용자의 결제 기록 보관(새 결제에는 쓰지 않음) |')
      expect(policy).toMatch(/\| Stripe, Inc\.\(privacy@stripe\.com\) \| 미국 \| [^|]+ \| 지난 결제 기록 보관\(새 결제에는 쓰지 않음\) \| 거래한 날부터 5년/)
    }
  })

  it('makes conversation memory an optional consent kept 365 days, on both surfaces', () => {
    for (const documents of SURFACES) {
      const policy = text(documents.privacyPolicy)
      expect(policy).toMatch(/\| (에이전트|Bot) 대화 기억 \| [^|]*검색에 쓰는 숫자 값[^|]*\| 선택 \|/)
      expect(policy).toContain('동의한 경우 지난 대화를 찾아 답변 품질을 높이는 데 반영')
      expect(policy).toMatch(/\| (에이전트|Bot) 대화 기억 \| 저장한 날부터 365일[^|]*\| 동의 \|/)
      expect(policy).toContain('AI 모델 학습에 쓰지 않습니다')
      expect(policy).toContain('외부 AI 모델 제공사에 보내지 않습니다')
      expect(policy).toContain('설정 › Bot › 대화 기억에서 끄면 저장된 대화 기억을 모두 지우고')
      const consent = text(documents.privacyConsent)
      expect(consent).toContain('대화 기억은 선택 항목이고 처음에는 꺼져 있습니다')
      expect(consent).toContain('대화 기억은 선택이므로 동의하지 않아도')
      expect(consent).toContain('저장한 날부터 365일이 지나면 지웁니다')
      expect(consent).toMatch(/\| 선택 \| (에이전트|Bot) 대화 기억\([^)]*검색에 쓰는 숫자 값\)/)
    }
  })

  it('calls the operator 운영자 and never 회사', () => {
    for (const document of Object.values(LEGAL_DOCUMENTS)) expect(text(document)).not.toMatch(/"회사"|회사(는|가|의) /)
  })

  it('shows unfilled individual fields as bracketed labels', () => {
    const terms = text(legalDocuments({ kind: 'individual', displayName: '채영준', contactEmail: 'support@push.devcyjoon.tech' }).termsOfService)
    expect(terms).toContain('| 운영자 구분 | 개인 |')
    expect(terms).toContain('| 성명 | 채영준 |')
    expect(terms).toContain('support@push.devcyjoon.tech')
    expect(terms).not.toContain('사업자등록번호 |')
  })

  it('shows the privacy officer phone only when the operator fills it', () => {
    const officer = (phone?: string) => text(legalDocuments({ kind: 'individual', displayName: '채영준', contactEmail: 'support@push.devcyjoon.tech', phone }).privacyPolicy)
    expect(officer()).toContain('| 개인정보 보호책임자 | 채영준 (운영자) |')
    expect(officer()).not.toContain('| 전화번호 |')
    expect(officer('010-0000-0000')).toContain('| 전화번호 | 010-0000-0000 |')
  })

  it('renders a registered business without placeholders or the individual notice', () => {
    const business = legalDocuments(BUSINESS)
    const terms = text(business.termsOfService)
    for (const value of ['푸시랩', '홍길동', '123-45-67890', '2027-서울강남-0001', '서울특별시 강남구 테헤란로 1', '02-0000-0000']) expect(terms).toContain(value)
    expect(terms).not.toContain('사업자 등록을 하지 않은 개인')
    expect(terms).not.toMatch(/\[(성명|상호|대표자|사업자등록번호|통신판매업 신고번호|주소|전화번호|이메일)\]/)
    expect(text(business.privacyPolicy)).toContain('| 개인정보 보호책임자 | 홍길동 (대표) |')
    expect(terms).toContain('| 호스팅서비스 제공자 | Cloudflare, Inc., HOSTINGER PTE LTD |')
  })

  it('keeps the designed article headings in order', () => {
    const headings = (document: LegalDocument) => document.articles.map((article) => article.heading)
    const inOrder = (all: string[], wanted: string[]) => wanted.map((heading) => all.indexOf(heading))
    const terms = inOrder(headings(LEGAL_DOCUMENTS.termsOfService), ['제1조 (목적)', '제2조 (정의)', '제3조 (약관의 효력과 변경)', '제8조 (서비스 이용)', '제16조 (이용자의 의무)', '제25조 (책임의 제한)'])
    const privacy = inOrder(
      headings(LEGAL_DOCUMENTS.privacyPolicy).map((heading) => heading.replace(/^\d+\. /, '')),
      ['수집하는 개인정보', '이용 목적', '보관 기간과 파기', '제3자 제공과 처리 위탁', '이용자의 권리', '문의처'],
    )
    for (const order of [terms, privacy]) {
      expect(order.every((index) => index >= 0)).toBe(true)
      expect([...order].sort((a, b) => a - b)).toEqual(order)
    }
  })

  it('numbers articles without gaps', () => {
    const check = (document: LegalDocument) => {
      const labels = document.articles.flatMap((article) => {
        const match = article.heading.match(/^제(\d+)조(?:의(\d+))?/)
        return match ? [match[2] ? `${match[1]}의${match[2]}` : match[1]] : []
      })
      let base = 0
      let sub = 1
      const expected = labels.map((label) => {
        if (!label.includes('의')) {
          base += 1
          sub = 1
          return `${base}`
        }
        sub += 1
        return `${base}의${sub}`
      })
      expect(labels).toEqual(expected)
    }
    check(LEGAL_DOCUMENTS.termsOfService)
    check(LEGAL_DOCUMENTS.paidTerms)
    const sections = LEGAL_DOCUMENTS.privacyPolicy.articles.map((article) => Number(article.heading.split('.')[0]))
    expect(sections).toEqual(sections.map((_, index) => index + 1))
  })

  it('states the paid terms price, refund route, and credit expiry on both surfaces', () => {
    for (const documents of SURFACES) {
      const paid = text(documents.paidTerms)
      for (const line of ['44,000원', '149,000원', '14,000원', '29,000원', '140,000원', '280,000원', '사용 기한이 없고 플랜이 끝나도 남아 있습니다', '3영업일 안에 앱 마켓에 환불을 요청', LEGAL_OPERATOR.contactEmail]) expect(paid).toContain(line)
    }
  })

  it('states the document purge and the employer email sign-up items', () => {
    const policy = text(LEGAL_DOCUMENTS.privacyPolicy)
    expect(policy).toContain('| 지운 서류 | 바로 목록·에이전트에서 빼고 30일 뒤 지움 | 이용자의 삭제 요청 |')
    expect(policy).toContain('올린 파일과 서비스에서 만든 서류를 지우고')
    expect(policy).toContain('글과 댓글을 지우는 일처럼')
    const consent = text(LEGAL_DOCUMENTS.privacyConsent)
    expect(consent).toContain('| 기업 이메일 가입 | 이메일 주소, 비밀번호(되돌릴 수 없게 암호화해 저장), 이름, 약관 동의 기록, 가입하는 사람의 휴대폰 번호와 인증한 시각, 사업자 정보(사업자등록번호, 개업일자, 대표자 이름, 상호) |')
    expect(policy).not.toMatch(/"회사"|회사(는|가|의) /)
    expect(consent).not.toMatch(/"회사"|회사(는|가|의) /)
  })

  it('ships no unfilled placeholder in the published texts', () => {
    for (const documents of SURFACES) for (const document of Object.values(documents)) expect(text(document)).not.toMatch(/\[[^\]]+\]|[{}]/)
  })

  it('refuses a placeholder it cannot fill instead of printing it', () => {
    const named = (displayName: string) => () => legalDocuments({ kind: 'individual', displayName, contactEmail: 'support@push.devcyjoon.tech' }, 'app')
    expect(named('{agnet}')).toThrow('{agnet}')
    expect(named('{이/가}')).toThrow('{이/가}')
    expect(named('{agent} 대화{을/를}')).toThrow('{을/를}')
    expect(named('{agent}{을/룰}')).toThrow('{agent}{을/룰}')
    expect(named('{agent}{이/가}')).not.toThrow()
  })

  it('keeps DeepInfra out of the 1.3 body, outside the change history and comparison tables', () => {
    for (const documents of SURFACES) {
      for (const document of Object.values(documents)) {
        const history = ['15. 처리방침의 변경', '부칙']
        const body = { ...document, articles: document.articles.filter(({ heading }) => !history.includes(heading)) }
        expect(text(body)).not.toContain('DeepInfra')
      }
    }
  })

  it('applies the correction 30 days after the day it is published', () => {
    expect(correctionDates('2027-01-10')).toEqual({ published: '2027년 1월 10일', applied: '2027년 2월 9일' })
    const { published, applied } = correctionDates(LEGAL_CORRECTED_ON)
    for (const documents of SURFACES) {
      for (const key of ['privacyPolicy', 'termsOfService'] as const) {
        expect(text(documents[key])).toContain(`${published}에 1.3의`)
        expect(text(documents[key])).toContain(`이미 가입한 이용자에게는 ${applied}부터 적용합니다.`)
      }
    }
  })

  it('keeps every table row as wide as its header', () => {
    for (const document of Object.values(LEGAL_DOCUMENTS))
      for (const block of document.articles.flatMap((article) => article.blocks))
        if (block.kind === 'table') for (const row of block.rows) expect(row).toHaveLength(block.columns.length)
  })
})
