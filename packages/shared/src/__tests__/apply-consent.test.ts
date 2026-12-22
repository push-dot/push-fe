import { describe, expect, it } from 'vitest'
import { APPLY_CONSENT } from '../index'

describe('APPLY_CONSENT', () => {
  it('pins the copy and version together', () => {
    expect(APPLY_CONSENT).toMatchInlineSnapshot(`
      {
        "label": "지원 정보를 기업에 제공하는 데 동의해요",
        "receiver": "받는 곳",
        "refusal": "동의하지 않을 수 있어요. 동의하지 않으면 이 공고에 지원할 수 없어요.",
        "rows": [
          {
            "name": "목적",
            "value": "채용 심사",
          },
          {
            "name": "전달하는 정보",
            "value": "이름, 이메일 주소, 고른 서류, 프로필의 한 줄 소개, 직무, 연차, 경력, 기술",
          },
          {
            "name": "보유 기간",
            "value": "탈퇴를 신청하고 30일이 지나 지울 때까지",
          },
        ],
        "version": "1.0",
      }
    `)
  })
})