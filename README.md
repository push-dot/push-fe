# push-fe

Push의 개인·기업 웹과 iOS·Android 앱, 그리고 앱이 함께 쓰는 패키지를 관리하는 pnpm 모노레포예요.

Push는 채용 공고를 찾는 데서 끝나지 않고 지원 서류 준비와 기업과의 대화까지 한 흐름으로 잇는 커리어 플랫폼이에요. 개인 사용자는 공고를 찾고 허브·소셜을 둘러보며 Push Bot으로 지원을 준비하고, 기업은 공고를 올리고 지원자를 관리해요. 앱 소스는 `apps/fo-web`, `apps/fo-mobile` 서브모듈에 있고, 이 저장소는 두 앱이 같이 쓰는 패키지와 잠금 파일을 맡아요. 화면 문구는 한국어이고, 글꼴은 Noto Sans KR이에요.

## 주요 기능·화면

- **공고 탐색과 지원** — 홈, 공고 목록, 검색에서 직군·경력·근무지로 공고를 좁히고 북마크와 지원까지 이어요. 공고 상세에서는 기업 정보와 함께 Bot이 계산한 적합도, 부족한 점을 봐요.
- **Push Bot** — 회사·공고마다 Bot을 만들고 채팅해요. 이력서와 경력기술서를 읽고 공고에 맞춰 고치기, 적합도와 부족한 점 확인, 점수 올리기, 마감 임박 공고와 지원 현황 정리, 캘린더 관리, 허브 프로필 다듬기, 제안 답장, 커리어 글 초안까지 맡겨요.
- **승인과 이어받기** — Bot이 무언가를 바꾸기 전에는 승인 카드로 먼저 물어봐요. 응답은 SSE로 받고, 진행 중인 대화는 끊겨도 이어 받아요. 정해 둔 시간에 알아서 일하는 예약 작업과, Bot이 기억한 내용을 직접 고치는 화면도 있어요.
- **자료함과 서류** — 파일, 문서, 북마크한 공고, 링크를 한곳에 모아 Bot과 함께 써요. Bot이 만든 서류는 자료함에 저장되고 PDF·DOCX로 내보내며, 허브 프로필은 PDF로 인쇄할 수 있어요.
- **허브와 소셜** — 프로필을 찾고 팔로우하며 기업 인증 배지와 경력을 봐요. 제안을 주고받고, 게시물과 댓글로 커리어 이야기를 나눠요.
- **기업 웹** — 사업자 확인을 마치면 공고를 만들고 지원자를 단계별로 관리해요. 담당자를 초대하고, 기업 에이전트로 공고 초안 작성, 지원 서류 검토, 면접 질문 준비를 해요.
- **요금제와 사용량** — 개인 FREE·PRO·ULTRA와 기업 Basic·Pro·Ultra 플랜을 두고, Bot별 사용량과 크레딧, 결제 내역을 관리해요.
- **로그인과 설정** — Google, Apple(iOS), GitHub, 휴대폰 번호로 로그인하고, 기업은 이메일로 가입해 사업자를 확인해요. 약관 동의와 재동의, 알림, 차단 목록, 계정 설정을 한곳에서 다뤄요.

## 요구 사항

- Node.js 22
- pnpm 11.0.4 (`packageManager`에 고정)
- Git과 서브모듈을 받을 수 있는 네트워크 접근
- iOS 빌드는 Xcode, Android 빌드는 Android Studio와 SDK 37

## 시작하기

```bash
git clone --recurse-submodules https://github.com/push-dot/push-fe.git
cd push-fe
pnpm install

pnpm --filter @push/fo-web dev      # http://localhost:5174
pnpm --filter @push/fo-mobile start # Expo 개발 서버
pnpm test
```

`python3 scripts/health.py`를 실행하면 긴 파일, 꺼 둔 검사, 조용히 넘어가는 오류 수가 `health.json`보다 늘었는지 확인할 수 있어요.

이미 받은 저장소는 `git submodule update --init`을 한 번 실행해요. 앱별 환경 변수와 빌드 명령은 각 앱 저장소의 README에 있어요.

## 구조

```
apps/
  fo-mobile/          Expo 개인 앱 (서브모듈)
  fo-web/             Vite 개인·기업 웹 (서브모듈)
packages/
  api-client/         push-be /api/v1 클라이언트
  design-system/      색·타입·간격 토큰과 아이콘
  shared/             한글 검색, 라벨, 약관
  eslint-config/      워크스페이스 린트 규칙
patches/              pnpm 패치
```

웹은 Feature-Sliced Design 구조를 따르고, 모바일은 Expo Router의 파일 라우트를 써요.

## 테스트와 CI

| 명령             | 하는 일                       |
| ---------------- | ----------------------------- |
| `pnpm test`      | 워크스페이스 전체 단위 테스트 |
| `pnpm typecheck` | 전체 타입 검사                |
| `pnpm lint`      | 전체 린트                     |
| `pnpm check`     | 타입 검사, 린트, 테스트, 빌드 |

CI는 PR과 `develop`·`main` push에서 Node 22와 pnpm으로 설치한 뒤 `turbo run typecheck lint test`와 `@push/fo-web` 빌드를 실행해요.

## 관련 링크

- [웹 배포](https://push.devcyjoon.tech)
- [push-be](https://github.com/push-dot/push-be) — API 서버
- [push-workspace](https://github.com/push-dot/push-workspace) — 제품 문서와 통합 워크스페이스
- [fo-web](https://github.com/push-dot/fo-web), [fo-mobile](https://github.com/push-dot/fo-mobile) — 앱 저장소
