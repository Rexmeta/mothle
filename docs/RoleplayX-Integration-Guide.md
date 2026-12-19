# RoleplayX 마케팅 사이트 연동 가이드

**작성일 2026-12-10 · Sites 비공개 검토본 기준**

## 1. 배포와 운영 구조

마케팅 사이트는 독립적인 Next.js App Router 애플리케이션이다. RoleplayBot이 시나리오 발행, 계정, 세션, 평가, 결제 권한의 기준 시스템이다. 마케팅 사이트는 발행된 시나리오의 공개 정보와 연결 경로만 소비한다.

| 대상 | 빌드 | 역할 |
|---|---|---|
| ChatGPT Sites | `npm run build:sites` | `out/` 정적 산출물. 빌드할 때 공개 카탈로그를 읽고 서버에서 HTML을 생성한다. 카탈로그 변경 후 재빌드가 필요하다. |
| Vercel | `npm run build` | Next.js 공개 페이지와 서버 API `/api/lead/`. 공개 카탈로그 조회 캐시는 300초다. |
| RoleplayX App | 운영 팀 관리 | 공개 시나리오 실행, 로그인, 가입, 세션, 평가, 결제, 권한 관리. |

`npm ci`, `npm run check`, `npm run build`, `npm run build:sites`, `node scripts/check-export.mjs` 순서로 확인한다. Sites와 Vercel 빌드는 동일 작업 디렉터리에서 순차 실행한다. 제안된 GitHub 저장소 이름은 `Rexmeta/RoleplayX-Web`이다. 초기 Sites 프로젝트에는 별도의 소스 저장소가 연결되어 있다.

재사용 UI는 `components/`에 있다. 제품과 솔루션 콘텐츠는 `lib/content.ts`, MDX 가이드는 `content/`, 영문 UI 문자열과 로케일 구성은 `messages/en.json`과 `i18n/request.ts`에 있다. 영문 경로를 유지한 상태에서 추가 언어용 라우팅과 번역 메시지를 도입할 수 있다.

## 2. 공개 카탈로그와 실제 체험

`ROLEPLAYX_APP_URL`에는 검증된 HTTPS 앱 원본, `ROLEPLAYX_CATALOG_URL`에는 공개 카탈로그를 반환하는 정확한 endpoint를 설정한다. 필요할 때만 `ROLEPLAYX_CATALOG_TOKEN`을 호스팅 서비스의 빌드 비밀 값으로 추가한다. 카탈로그 접근 키는 빌드 또는 서버 요청 헤더에 들어간다.

응답은 `{"experiences":[...]}` 객체다. 다음 데이터는 연동 작업용 계약 예시다.

```json
{
  "experiences": [{
    "slug": "impossible-buyer",
    "title": "The Impossible Buyer",
    "hook": "Win over a buyer who’s heard every pitch.",
    "category": "Sales",
    "portrait": "https://media.example.com/personas/buyer.jpg",
    "role": "Skeptical procurement director",
    "situation": "The buyer is weighing a renewal with their incumbent.",
    "objective": "Identify the decision criteria and agree on a follow-up.",
    "minutes": 7,
    "difficulty": "Advanced",
    "skills": ["Discovery", "Objection handling"],
    "languages": ["English"],
    "published": true,
    "launchPath": "/try/impossible-buyer"
  }]
}
```

서버 어댑터가 공개 필드만 선택하고 `published: true` 및 실행 경로를 검사한다. 프롬프트, 인물의 비공개 동기, 평가 정답, 초안, 세션 정보는 카탈로그 계약에서 제외한다. 공개 응답이 없으면 사이트는 명시적으로 표시된 예시 카드를 보여 주고 실행 버튼을 비활성화한다. 예시 상세는 검색 엔진 색인 대상에서 빠진다. `ROLEPLAYX_FIXTURES=1`은 개발 모드에서만 작동한다.

`ROLEPLAYX_GENERAL_TRY_PATH`, `ROLEPLAYX_LOGIN_PATH`, `ROLEPLAYX_SIGNUP_PATH`, `ROLEPLAYX_CUSTOM_DEMO_PATH`에는 운영 앱에서 확인한 상대 경로만 입력한다. 저장소에 있는 `/guest-demo` 코드와 공개 발행 카탈로그 계약은 별도로 검증한다. 출시 시 실제 제품 캡처를 제공받으면 예시 이미지와 함께 표기하고 캡처에서 고객 정보와 내부 데이터를 제거한다.

## 3. CRM, 예약, 파일럿 결제

| 설정 | 용도 |
|---|---|
| `ROLEPLAYX_LEAD_ENDPOINT` | Sites에서 호출할 승인된 HTTPS 서버 주소. Vercel의 `/api/lead/`도 사용 가능하다. |
| `CRM_WEBHOOK_URL`, `CRM_WEBHOOK_TOKEN` | Vercel 서버에서 연결할 CRM 또는 CRM 어댑터. 인증 토큰은 서버 비밀 값이다. |
| `CRM_ALLOWED_ORIGINS` | Vercel 인입에 허용하는 Sites·검토 환경 원본 목록. 쉼표로 구분한다. `SITE_URL` 원본은 기본 허용된다. |
| `ROLEPLAYX_BOOKING_URL` | 데모 예약 서비스에서 제공하는 실제 예약 링크. |
| `PILOTS_VERIFIED` | 운영 가격과 제공 범위를 확인한 뒤 `1`로 설정한다. |
| `PILOT_*_PRICE_USD`, `PILOT_*_ENTITLEMENT`, `PILOT_*_CHECKOUT_PATH` | 마케팅 표시 가격, 승인된 제공 범위 문구, 앱 체크아웃 경로. 결제 금액과 권한은 결제 시스템에서 최종 확인한다. |

문의 종류는 `demo`, `pilot`, `partner`, `custom`, `contact`다. 인입 요청은 JSON `POST`이며 `Idempotency-Key` UUID를 포함한다. 허용 원본을 명시하고 `Content-Type`과 `Idempotency-Key`의 CORS preflight를 승인한다. 폼에서 성공을 표시하려면 인입 endpoint가 성공 상태 코드와 `{"accepted":true}`를 함께 반환해야 한다. CRM 어댑터는 같은 키로 재시도된 요청을 한 건으로 처리한다. 공개 전 운영 환경에서 요청 속도 제한을 적용하고 CRM에서 수신·담당자 할당·중복 방지까지 확인한다.

제안 가격은 Starter $499, Business $1,999, Founding Partner $4,999다. 승인 전 사이트는 제안 가격과 문의 경로를 보여 준다. 제품 사용 한도와 결제 링크를 확인한 플랜만 구매 버튼을 표시한다.

## 4. 캠페인과 전환 이벤트

유입 링크에서 `utm_source`, `utm_medium`, `utm_campaign`, `utm_id`, `utm_content`, `utm_term` 필드만 받는다. 허용된 값은 현재 탭의 세션 저장소와 검증된 앱·예약·문의 링크로 전달한다. 세션 키나 CRM 인증 값은 URL에 전달하지 않는다.

| 이벤트 | 발생 주체 |
|---|---|
| `landing_visit`, `scenario_view`, `cta_click` | 마케팅 웹 |
| `preview_start`, `preview_complete`, `preview_assessment_view` | 마케팅 예시 체험 |
| `lead_created` | CRM 인입 성공 응답 이후 마케팅 웹 |
| `demo_start`, `demo_complete`, `assessment_view` | RoleplayX 앱에서 실제 세션 기준으로 구현 및 검증 |
| `meeting_booked` | 예약 서비스 확정 웹훅 |
| `paid_pilot` | 결제 서비스의 결제 확정 웹훅 |

마케팅 collector는 `NEXT_PUBLIC_ANALYTICS_ENDPOINT`로 설정한다. 마케팅 웹 JSON은 `{event, subject?, campaign}`을 전송한다. 브라우저의 GPC 또는 DNT가 활성화된 경우 이 웹 이벤트를 전송하지 않는다. 실제 앱과 예약·결제 서비스는 비식별 집계에 필요한 이벤트와 캠페인 값만 추가하며 대화, 오디오, 평가 내용, 이메일, 이름은 마케팅 collector에 보내지 않는다. 결제는 통화와 실결제 금액을 결제 시스템에서 집계하고 테스트·환불 건을 실제 성과에서 정리한다.

## 5. 공개 전 검증할 운영 정보

1. 마케팅 원본 `mothle.com`와 앱 원본 `role.mothle.com`의 DNS, TLS, 운영자, 리디렉션을 확인한다. 앱 호스트는 앱 자체 robots 정책과 비공개 페이지의 접근 제어를 적용한다.
2. 승인된 개인정보 처리 방침과 데이터 처리 정보, 책임 연락처, 보존·삭제 정책을 게시한다. 고객 사례나 로고, 인증, SLA는 증빙과 게시 권한을 확인한 뒤 추가한다.
3. RoleplayBot 저장소의 공개 라이선스는 CC BY-NC 4.0이다. 상용 운영에 필요한 권리는 프로젝트 권리자와 확인한다. 마케팅 사이트에는 RoleplayBot 소스나 벤치마크 자산을 복제하지 않았다.
4. Sites에서는 `SITE_URL=https://mothle.com`와 필요한 빌드 변수를 설정하고 재빌드한다. 최종 DNS와 QA를 통과한 후에만 `SITE_INDEXABLE=1`로 공개 검색을 허용한다.
5. 공개 환경에서 실제 무료 체험 시작 → 완료 → 평가 확인, CRM 접수 → 예약, 테스트 체크아웃 → 결제 확인까지 데스크톱과 모바일에서 확인한다.

## 참고 자료

- 제품 근거 [RoleplayBot README](https://github.com/Rexmeta/RoleplayBot/blob/main/README.md) · [Guest Demo 라우트](https://github.com/Rexmeta/RoleplayBot/blob/main/server/routes/guestDemo.ts) · [저장소 라이선스](https://github.com/Rexmeta/RoleplayBot/blob/main/LICENSE)
- 벤치마크 [Second Nature 홈페이지](https://secondnature.ai/) · [AI Role Play](https://secondnature.ai/ai-role-play/) · [제품](https://secondnature.ai/product/) · [무료 체험](https://secondnature.ai/resources/free-simulations/) · [리소스](https://secondnature.ai/resources/)
- 구현 근거 [Next.js 정적 내보내기](https://nextjs.org/docs/app/guides/static-exports) · [next-intl App Router](https://next-intl.dev/docs/getting-started/app-router)
- 사용 이미지 [Unsplash 라이선스](https://unsplash.com/license). 사이트의 예시 인물 사진은 `public/portraits/`에 포함되어 있다.

## 솔루션과 파일럿 출시 점검

1. Next.js 서버 또는 Sites 워커의 ROLEPLAYX_APP_URL에 실제 앱의 HTTPS 원본을 지정한다. 브라우저는 같은 출처의 GET `/api/availability/`를 호출한다. 서버는 앱의 `/api/scenarios/solution-catalog`에서 공개 승인된 목록을 읽는다. 앱에서 게시 상태와 접근 권한을 검증해야 한다. 마케팅 서버는 등록한 키에 대해 key, scenarioId, versionId, languages만 전달한다.
2. 상품별 PRICE_USD, 서로 다른 CHECKOUT_PATH와 승인된 제공 범위를 입력한다. 영어는 PILOT_STARTER_ENTITLEMENT, 한국어는 PILOT_STARTER_ENTITLEMENT_KO처럼 쓴다. 중국어와 일본어는 _ZH와 _JA를 붙인다. BUSINESS와 PARTNER에도 같은 규칙을 적용한다. 결제 테스트 환경에서 가격과 권한 부여를 검증한 후 운영 PILOTS_VERIFIED를 1로 설정한다. 중단하려면 0으로 되돌린다.
3. `/api/availability/?offers=ko` 등에서 언어별로 승인 설정이 완비된 상품만 반환한다. 결제 금액과 권한은 앱에서 결정한다. 앱 주소 또는 상품 정보가 빠지면 상담 경로를 유지한다.
4. Sites에서 INBOX_OWNER_EMAIL 계정으로 로그인한 뒤 `/inbox/?view=launch`를 연다. 14개 시나리오와 3개 상품을 언어별로 확인한다. 표시된 수는 설정과 카탈로그 일치 건수다. 실제 로그인, 연습 완료, 평가 조회, 결제 확정 및 중복 결제 방지는 각각 별도 검증한다.

## Mothle commercial launch

Mothle (More than learning) hosts the marketing site at https://mothle.com. RoleplayX is the practice product. Keep the marketing site private and SITE_INDEXABLE=0 during review.

1. Configure ROLEPLAYX_APP_URL=https://augur.kr on the running server. For a Next.js server, also set ROLEPLAYX_LOGIN_PATH=/auth. For Sites use build:inbox and redeploy after a runtime variable change. The separate ROLEPLAYX_CATALOG_URL expects an experiences array. Do not point it at the solution-catalog endpoint.
2. Import each solution package into RoleplayBot, check learner access and translations, publish a version and bind its key, scenarioId, versionId and languages using ROLEPLAYX_SOLUTION_APPROVALS in the app environment. Run npm run validate:solution-catalog in RoleplayBot with the target database. Never commit private prompts, credentials or production approvals here.
3. Check /api/availability/ and /inbox/?view=launch. A missing, empty or invalid catalog must leave inquiry links active. Test /ko/experiences/ with one approved case and a second case in an unapproved locale. The launch endpoint rechecks the catalog before redirect. Verify login, persona selection, practice, feedback and a second attempt in the actual app. Repeat on desktop and mobile.
4. Before moving to https://role.mothle.com, provision TLS, origin settings and authentication callbacks, test the same published IDs and keep the old host available for active sessions. Change ROLEPLAYX_APP_URL and redeploy. Revert it to https://augur.kr if checks fail. A private network host requires an approved public gateway for learners and catalog requests.
5. Verify owner inbox, privacy terms, billing receipts, fulfillment and refunds before enabling paid offers. Confirm DNS verification, A records and TLS before changing audience and enabling indexing. Keep /inbox and /api out of search. Verify the existing operator can access the inbox after any audience change.
