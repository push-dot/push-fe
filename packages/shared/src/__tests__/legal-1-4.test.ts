import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LEGAL_DOCUMENTS, LEGAL_OPERATOR, LEGAL_VERSION, legalDocuments, legalDocuments14, legalMarkdown } from '../index'
import { publicationDateText } from '../legal/operator'

const DATE = '2027-02-03'
const DRAFT = { web: legalDocuments14(null), app: legalDocuments14(null, LEGAL_OPERATOR, 'app') }

const withoutHistoryRows = (text: string) =>
  text
    .split('\n')
    .filter((line) => !/^\| 1\.\d+ \|/.test(line))
    .join('\n')

describe('legal documents 1.4', () => {
  it('stays out of the current documents until it is asked for', () => {
    expect(LEGAL_VERSION).toBe('1.3')
    for (const document of Object.values({ ...LEGAL_DOCUMENTS, ...legalDocuments(LEGAL_OPERATOR, 'app') })) expect(document.version).toBe('1.3')
  })

  it.each(['web', 'app'] as const)('matches the reviewed %s text', async (surface) => {
    for (const key of ['termsOfService', 'privacyPolicy', 'privacyConsent', 'marketingConsent'] as const) {
      await expect(legalMarkdown(DRAFT[surface][key])).toMatchFileSnapshot(`../legal/md/1.4/${surface}/${key}.md`)
    }
  })

  it('derives the publication date 30 calendar days before the effective date', () => {
    expect(publicationDateText('2027-02-03')).toBe('2027년 1월 4일')
    expect(publicationDateText('2027-01-01')).toBe('2026년 12월 2일')
  })

  it('takes its effective date from the caller, and leaves the paid terms at 1.3', () => {
    const documents = legalDocuments14(DATE)
    for (const key of ['termsOfService', 'privacyPolicy', 'privacyConsent', 'marketingConsent'] as const) {
      expect(legalMarkdown(documents[key])).toContain('시행일 2027년 2월 3일 · 버전 1.4')
    }
    for (const key of ['termsOfService', 'privacyPolicy'] as const) {
      const text = legalMarkdown(documents[key])
      expect(text).toContain('2027년 1월 4일에 공개했습니다.')
      expect(text).toContain('공개하기 전에 가입한 이용자에게는 공개하고 30일 뒤인 2027년 2월 3일부터 적용합니다.')
      expect(text).toContain('공개한 뒤 시행일 전에 1.4에 동의한 이용자에게는 동의한 때부터 적용합니다.')
      expect(text).toContain('| 1.3 | 2027년 1월 20일 |')
      expect(text).toContain('| 1.4 | 2027년 2월 3일 |')
      expect(text).not.toContain('공개한 날부터 시행')
    }
    expect(documents.paidTerms).toEqual(LEGAL_DOCUMENTS.paidTerms)
  })

  it.each(['web', 'app'] as const)('leaves no 공개하고 30일 뒤 without its date in any %s document once dated', (surface) => {
    const documents = Object.values(legalDocuments14(DATE, LEGAL_OPERATOR, surface))
    expect(documents).toHaveLength(5)
    for (const document of documents) {
      expect(legalMarkdown(document).replace(/공개하고 30일 뒤인 \d{4}년 \d+월 \d+일/g, '')).not.toContain('공개하고 30일 뒤')
    }
  })

  it('says 공개하고 30일 뒤 while the publication date is null', () => {
    for (const key of ['termsOfService', 'privacyPolicy'] as const) {
      const text = legalMarkdown(DRAFT.web[key])
      expect(text).toContain('시행일 공개하고 30일 뒤 · 버전 1.4')
      expect(text).toContain('공개하기 전에 가입한 이용자에게는 공개하고 30일 뒤부터 적용합니다.')
      expect(text).not.toContain('공개한 날에 공개했습니다')
      expect(text).not.toContain('공개한 날부터 시행')
      expect(text).toContain('| 1.4 | 공개하고 30일 뒤 |')
    }
  })

  it('states each connection and the Google Limited Use requirements', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      const text = legalMarkdown(privacyPolicy)
      for (const line of ['| Google 캘린더 연결 |', '| Google Drive 연결 |', '| Notion 연결 |', 'including the Limited Use requirements.']) expect(text).toContain(line)
    }
  })

  it('numbers the articles without gaps', () => {
    const numbers = DRAFT.web.privacyPolicy.articles.map(({ heading }) => Number(heading.match(/^(\d+)\./)?.[1]))
    expect(numbers).toEqual(numbers.map((_, index) => index + 1))
  })

  it('leaves out the reference-data consent and agent applications', () => {
    for (const { termsOfService, privacyPolicy } of Object.values(DRAFT)) {
      for (const text of [legalMarkdown(termsOfService), legalMarkdown(privacyPolicy)]) {
        expect(text).not.toContain('공고에 지원서를 내는 일')
        expect(text).not.toContain('참고 데이터 제공 동의')
      }
    }
  })

  it('leaves 프로젝트 실행 out of the 1.4 privacy policy', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      expect(legalMarkdown(privacyPolicy)).not.toContain('프로젝트 실행')
    }
  })

  it('leaves the security input and external site work rows out of 1.4 and keeps 1.3 as published', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      const text = legalMarkdown(privacyPolicy)
      for (const row of ['| 보안 입력 |', '| 보안 입력 값과 사이트 접속 상태 |', '| 외부 사이트 작업 기록 |']) {
        expect(text).not.toContain(row)
      }
    }
    const surfaces = [
      [LEGAL_DOCUMENTS, ''],
      [legalDocuments(LEGAL_OPERATOR, 'app'), 'app/'],
    ] as const
    for (const [documents, directory] of surfaces) {
      const file = new URL(`../legal/md/${directory}privacyPolicy.md`, import.meta.url)
      expect(legalMarkdown(documents.privacyPolicy)).toBe(readFileSync(file, 'utf8'))
    }
  })

  it('names Datadog as a past recipient in both 1.4 surfaces', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      const text = legalMarkdown(privacyPolicy)
      expect(text).toContain('| Datadog, Inc. | 서버 요청 기록과 성능 기록 수집(지금은 보내지 않음) |')
      expect(text).toContain(
        '| Datadog, Inc.(privacy@datadoghq.com) | 미국 | 서버 요청 기록(경로, 상태, 처리 시간, 요청 식별값) | 성능과 장애 분석 | 지금은 보내지 않음. 2026년 12월 23일까지 보낸 기록은 로그 15일, 요청 추적 최대 30일 |',
      )
      expect(text).toContain('Datadog으로 더 이상 기록을 보내지 않는다고 적고,')
      expect(text).toContain('OpenAI·DeepInfra·Sentry·Datadog·Cloudflare R2 수탁과 국외 이전을 더하고,')
    }
  })

  it('states the AI processing server operation logs in both surfaces', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      const text = legalMarkdown(privacyPolicy)
      expect(text).toContain(
        'AI 처리 서버의 운영 기록: 오류를 찾고 서버를 안전하게 운영하려고 회원 번호, 대화와 작업 번호, 요청 주소의 경로, 일부를 가린 휴대폰 번호, 오류 내용을 최대 14일 보관합니다. 오류를 일으킨 입력값이 오류 내용에 섞여 남을 수 있습니다.',
      )
      expect(text).toContain('| AI 처리 서버의 운영 기록 | 최대 14일 | 오류 해결, 보안 |')
      expect(text).toContain(
        '휴대폰 번호와 인증 문자 내용(인증번호), AI 처리 서버의 운영 기록(회원 번호, 대화와 작업 번호, 요청 주소의 경로, 일부를 가린 휴대폰 번호, 오류 내용)',
      )
      expect(text).toContain('일부를 가린 휴대폰 번호만 운영 기록에 남김. 운영 기록은 최대 14일')
    }
  })

  it('qualifies the operation-log sentence in both surfaces', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      const text = legalMarkdown(privacyPolicy)
      expect(text).not.toContain('운영 기록에는 로그인 토큰, 서류 내용, 이메일 내용을 남기지 않습니다.')
      expect(text).toContain(
        '운영 기록에 로그인 토큰, 서류 내용, 이메일 내용을 따로 남기지 않습니다. 다만 1항에 적은 것처럼 오류를 일으킨 입력값이 오류 내용에 섞여 남을 수 있습니다.',
      )
    }
  })

  it('keeps the AI answer report retention identical except for the agent word on each surface', () => {
    const row = (text: string) => text.split('\n').filter((line) => line.startsWith('| AI 답변 신고 |')).pop()
    const app = row(legalMarkdown(DRAFT.app.privacyPolicy))
    const web = row(legalMarkdown(DRAFT.web.privacyPolicy))
    expect(app).toContain('대화나 Bot을 지우면')
    expect(web).toContain('대화나 에이전트를 지우면')
    expect(app?.replace('대화나 Bot을 지우면', '대화나 {agent}{을/를} 지우면')).toBe(
      web?.replace('대화나 에이전트를 지우면', '대화나 {agent}{을/를} 지우면'),
    )
    for (const text of [legalMarkdown(DRAFT.app.privacyPolicy), legalMarkdown(DRAFT.web.privacyPolicy)]) {
      expect(text).not.toContain('그 답변이나 계정을 지우면 함께 지움')
    }
  })

  it('does not describe the unreleased recruiting app outside the history table', () => {
    for (const { termsOfService, privacyPolicy } of Object.values(DRAFT)) {
      for (const text of [legalMarkdown(termsOfService), legalMarkdown(privacyPolicy)]) {
        const body = withoutHistoryRows(text)
        expect(body).not.toContain('Android')
        expect(body).not.toContain('Google Play')
        expect(body).not.toContain('Push 앱과 같은 방법')
        expect(body).not.toContain('등록한 앱(Push, Push Bot)')
      }
    }
  })

  it('collects, uses, keeps and protects the own API keys on both 1.4 surfaces', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      const text = legalMarkdown(privacyPolicy)
      expect(text).toContain(
        '| Code의 내 API 키 | 이용자가 등록한 Anthropic이나 OpenAI의 API 키(암호화해 저장하고, 화면에 보여 줄 끝 4자리는 암호화하지 않고 따로 저장함), 키를 발급한 회사, 저장한 시각, 키의 상태(정상 또는 거절됨), 회사별 동의 기록(회사, 동의한 문구의 버전과 언어, 동의하고 철회한 시각), Code를 이용자의 키로 실행했다는 기록 | 선택(내 API 키로 Code를 쓸 때) |',
      )
      expect(text).toContain('| 내 API 키로 Code 쓰기 | 이용자가 고른 회사로 이용자의 API 키를 써서 Code 요청을 보내고, 키가 맞는지 확인하는 일 | 동의 |')
      expect(text).toContain('| Code의 내 API 키 | 이용자가 키를 지우거나 탈퇴를 신청하면 바로 지움. 탈퇴를 취소해도 되살리지 않음 | 이용자의 선택 |')
      expect(text).toContain('| 외부 서비스 연결, 내 API 키, AI 제공사 전송 동의 기록 | 탈퇴하면 30일 뒤 지움 | 동의한 사실의 확인 |')
      expect(text).toContain(
        '이용자가 자기 API 키로 Code를 쓰면 요청은 이용자가 고른 회사(Anthropic이나 OpenAI)에 있는 이용자의 계정으로 갑니다. 그 회사는 이때 운영자의 수탁자가 아니라 이용자와 맺은 약관에 따라 요청을 처리합니다.',
      )
      expect(text).toContain('이용자가 등록한 API 키도 같은 방식으로 저장합니다.')
      expect(text).toContain('AI 처리 서버의 운영 기록, Code에서 쓰는 이용자의 API 키를 더하고,')
    }
  })

  it('sends own API key Code requests straight to the chosen company on both 1.4 surfaces', () => {
    for (const { privacyPolicy } of Object.values(DRAFT)) {
      const text = legalMarkdown(privacyPolicy)
      expect(text).toContain(
        'Code가 명령을 실행한 결과, 서류와 경력 근거,',
      )
      expect(text).toContain(
        '| OpenAI OpCo, LLC(privacy@openai.com) | 미국 | Code 세션의 요청과 대화, 첨부 자료, 저장소 코드, 명령을 실행한 결과 | AI 모델로 Code 요청 처리 | 응답을 만든 뒤 제공사 정책에 따른 기간 |',
      )
      expect(text).toContain(
        '이용자가 자기 API 키로 Code를 실행하는 동안에는 위 표의 OpenAI 줄에 적은 항목을 이용자의 API 키와 함께, OpenRouter를 거치지 않고 이용자가 고른 회사(미국의 Anthropic, PBC나 OpenAI OpCo, LLC)로 바로 보냅니다. 이 동안에는 운영자의 계정이나 다른 AI 제공사로 보내지 않습니다. 이용자는 메시지마다 자기 API 키와 크레딧 가운데 무엇을 쓸지 바꿀 수 있습니다. 크레딧으로 바꾸면 그 세션의 앞선 대화도 운영자의 계정을 거쳐 위 표의 AI 제공사로 가고, 자기 API 키로 바꾸면 앞선 대화도 이용자가 고른 회사로 갑니다. 자기 API 키로 보낸 요청에는 앞에 적은 제공사 설정이 적용되지 않으며,',
      )
      expect(text).toContain('AI 제공사 전송 동의를 철회하면 키는 남지만 쓸 수 없고, 이용자가 직접 지울 수 있습니다.')
    }
  })

  it('has no old OpenAI name and no claim that Code reads Push data in 1.4', () => {
    for (const { privacyPolicy, termsOfService } of Object.values(DRAFT)) {
      for (const text of [legalMarkdown(privacyPolicy), legalMarkdown(termsOfService)]) {
        expect(text).not.toContain('OpenAI, L.L.C.')
        expect(text).not.toContain('Code가 읽은')
      }
    }
  })

  it('puts the own API key terms in 제9조 and 제9조의3 on both 1.4 surfaces', () => {
    for (const { termsOfService } of Object.values(DRAFT)) {
      const text = legalMarkdown(termsOfService)
      expect(text).not.toContain('이용자가 자기 API 키를 등록해 쓰는 기능은 제공하지 않습니다.')
      expect(text).toContain('이용자가 자기 API 키를 등록해 쓰는 기능은 Code에서만 제공하며, 제9조의3에 따릅니다.')
      expect(text).toContain('"크레딧"이란')
      expect(text).toContain('## 제9조의3 (Code의 GitHub 쓰기와 내 API 키)')
      expect(text).toContain('4. 프로젝트 실행은 이용자가 한 번 승인하면')
      expect(text).toContain(
        '5. PRO와 ULTRA 이용자는 자기 Anthropic이나 OpenAI API 키를 등록해 Code에서 쓸 수 있습니다. 키를 처음 저장하기 전에 회사별로 동의를 받습니다.',
      )
      expect(text).toContain('AI 사용 요금은 그 회사가 이용자에게 직접 청구하며, 운영자는 그 요금을 받거나 환불하지 않습니다.')
      expect(text).toContain(
        '6. 자기 API 키를 쓰더라도 Code 작업을 시작한 때부터 끝날 때까지 서버를 쓴 시간만큼 크레딧을 뺍니다.',
      )
      expect(text).toContain('크레딧이 없으면 자기 API 키로도 Code를 쓸 수 없고, Code의 사용 한도도 똑같이 적용됩니다.')
      expect(text).toContain(
        '7. 이용자는 자기에게 쓸 권한이 있는 API 키만 등록해야 하며, 언제든 키를 지울 수 있습니다. 키를 지우면 그 키로 하던 작업도 멈춥니다.',
      )
      expect(text).toContain('서비스에서 키를 지워도 그 회사에서 키가 폐기되지는 않으므로, 더 쓰지 않을 키는 그 회사에서도 폐기해야 합니다.')
      expect(text).toContain('Code의 GitHub 이슈·댓글·병합과 이용자의 API 키를 쓰는 조건을 더하고,')
    }
  })

  it('keeps DeepInfra, the old menu path and the old phone wording out of 1.4', () => {
    for (const documents of Object.values(DRAFT)) {
      for (const key of ['termsOfService', 'privacyPolicy', 'privacyConsent', 'marketingConsent'] as const) {
        const text = legalMarkdown(documents[key])
        expect(text).not.toContain('마이 › 연결')
        expect(text).not.toContain('대표자의 휴대폰 번호')
        const body = withoutHistoryRows(text)
          .split('\n')
          .filter((line) => !line.startsWith('2026년 12월 23일에 1.3의'))
          .join('\n')
        expect(body).not.toContain('DeepInfra')
      }
    }
  })

  it('keeps the published 1.3 output byte for byte', () => {
    const surfaces = [
      ['web', LEGAL_DOCUMENTS, ''],
      ['app', legalDocuments(LEGAL_OPERATOR, 'app'), 'app/'],
    ] as const
    for (const [, documents, directory] of surfaces) {
      for (const document of Object.values(documents)) {
        const file = new URL(`../legal/md/${directory}${document.key}.md`, import.meta.url)
        expect(legalMarkdown(document)).toBe(readFileSync(file, 'utf8'))
      }
    }
  })
})
