# RoleplayX 마케팅 콘텐츠 비교와 적용 기록

2026-12-30 · 마케팅 기준 [mothle 4d286c5](https://github.com/Rexmeta/mothle/tree/4d286c56afe5757f74df04e428677081d1579bb3) · 서비스 기준 [RoleplayBot 21939d4](https://github.com/Rexmeta/RoleplayBot/tree/21939d4caed1947ef12c4e1adcce936bec415a81)

## 검토 범위

[Second Nature](https://secondnature.ai/) 홈에서 연결되는 동일 도메인 공개 문서 54개를 브라우저에서 하단으로 스크롤해 본문과 마지막 섹션을 확인했다. 홈 1개, 메뉴 및 문의 경로 36개, 하단 정책·기술 문서 3개, 홈에서 연결된 사례·기사 14개다. 중복 앵커, 외부 로그인, 외부 신뢰센터, 각 자료실의 전체 페이지네이션과 하위 게시물 전수조사, 양식 제출 뒤의 비공개 자료는 포함하지 않았다. 비교표 첫 열은 secondnature.ai 기준 경로다. 한 기능을 여러 메뉴에 연결하는 경우 대표 경로를 적었다.

[augur.kr](https://augur.kr/) 공개 화면에서 이메일 로그인, 게스트 체험 및 가입 진입점을 확인했다. 로그인 이후의 기능 근거는 아래 코드다. 배포 버전과 기업별 활성화 상태는 별도 확인이 필요하다.

- [카탈로그](https://github.com/Rexmeta/RoleplayBot/blob/21939d4caed1947ef12c4e1adcce936bec415a81/server/services/solutionCatalog.ts)에서 승인 키, 공개 여부, 패키지와 게시 버전을 검사한다. 마케팅의 언어별 직접 실행은 일치하는 승인 항목이 있을 때만 제공한다. 일반 앱 링크는 특정 실습을 보장하지 않는다.
- [개인 코칭](https://github.com/Rexmeta/RoleplayBot/blob/21939d4caed1947ef12c4e1adcce936bec415a81/docs/ai-skills-coach/README.md)은 선택형 한국어 텍스트 파일럿이다. 최초 답변, 재연습, 새 상황의 답변을 비교한다. 웹 예시에서는 방문자가 직접 읽고 다시 쓰며 모델을 호출하지 않는다.
- [LMS 연동](https://github.com/Rexmeta/RoleplayBot/blob/74930d9ba22c908cc5b47f4b7d00ec2686e8a135/docs/enterprise/lms-impact.md)은 승인된 수료 정보를 읽어 평가와 연결한다. 신청·진도·이수 판정은 LMS에 남긴다.

## 페이지별 대조

| 기준 경로 | 본문에서 하단까지의 설득 방식 | RoleplayX 경로 | 발견한 문제와 반영 내용 |
|---|---|---|---|
| / | 도입 목적 선택, 데모, 고객 사례, 제품군, 질문, 문의 | / | 추상적인 성장 문구를 바꾸고 14개 업무 장면을 직접 고르는 연습과 팀 검토 자료를 연결 |
| /ai-role-play | 자료 기반 제작, 역할별 연습, 보안, FAQ, 체험 | /product/ai-roleplay | 대화 기능 설명을 배송 확약과 회신 약속 비교로 구체화 |
| /ai-sales-coach | 미팅 준비, 매니저 관점, 보안, 사례, 문의 | /product/ai-sales-coach | 할인 제안 전에 재무 기준을 묻는 코칭 질문과 구매자 반론 추가 |
| /ai-skills-coach | 역량 격차, 맞춤 코칭, 계층별 인사이트, FAQ | /product/ai-skills-coach | 선택형 7일 재검증의 범위와 반복 인용 시 한계, 면담 답변 비교 |
| /mcp | 팀별 요청 예시, 설정, 실행 유도 | /integrations/mcp | 공개 목표와 비공개 메모를 구분하는 검토 기준. 실제 호출 없는 미리보기 |
| /crm | 지원 플랫폼, 교육과 거래의 연결, 문의 | /integrations/crm | 모의 협상과 실거래 단계 구분. 공급사별 지원은 미확인 |
| /category/product | 업데이트 목록에서 글로 연결 | /resources/news | 새로 체험할 수 있는 4개 언어 실습을 구체적으로 소개 |
| /insurance | 청구 상담의 부담, 훈련 단계, 성과, 문의 | /industries/insurance | 35만 원 차액과 오후 3시 회신을 구분하는 재검토 답변 |
| /technology | 영업 준비, 제품 변화, 결과, 문의 | /industries/technology | 데이터 불일치 시 조회만 허용할 조건과 승인자 |
| /telco | 통신 영업과 서비스, 과정, 결과, 문의 | /industries/telecommunications | 결제 중단 범위와 다음 상황 공유 시점을 구분 |
| /financial-services | 규정과 고객 응대, 연습, 결과 | /industries/financial-services | 수수료 검토 요청과 지급 승인 차이를 설명 |
| /education | 학습 적용, 활용 장면, 성과 | /industries/education | 작업량과 협업 점수의 차이를 회의록으로 확인 |
| /use-case/sales | 적응, 코칭, 실전 준비, 체험, 질문 | /solutions/sales-enablement | 재무팀 접촉 거절 후 보낼 자료와 다음 회의 제안 |
| /use-case/customer-support | 대응 품질, 사례, 신뢰 근거 | /solutions/customer-service | 회신 누락 인정, 수령 대안과 연락 시각 제시 |
| /use-case/learning-and-development | 과정 개발, 검증, 시스템 연결, 질문 | /solutions/talent-development | 참여 24명·이수 20명·비교 16명 구분과 현업 관찰자 지정 |
| /use-case/human-resources | 인사 적용, 교육 방식, 사례, 검증 | /solutions/human-resources | 팀 성과에서 지원자의 개인 결정을 분리하는 면접 질문 |
| /use-case/call-center | 상담 상황, 훈련 단계, 사례와 문의 | /solutions/contact-centers | 기존 조치를 재확인하고 이관을 끝까지 책임지는 표현 |
| /enterprise | 대규모 운영, 보안, 여러 팀, 상담 | /solutions/enterprise | 두 지역 독립 채점과 확대 보류 기준, LMS 경계와 장비·데이터 질문 |
| /resources | 유형별 탐색과 상세 이동 | /resources | 자료 검색 외에 설계·승인·측정 순서 제시 |
| /blog | 글 모음과 관련 글 | /resources/blog | 공감하라는 코멘트를 관찰할 수 있는 첫 문장으로 수정 |
| /resources/awards | 외부 평가와 연도별 수상 | /resources/awards | 발급처와 판본 대조 기준. 확인된 수상 실적 없음 |
| /resources/videos | 고객 영상과 후속 자료 | /resources/testimonials | 고객 인터뷰 검증 질문. 공개 증언이나 영상 미확보 |
| /glossary | 개념 검색과 상세 설명 | /resources/glossary | 같은 사례로 근거·기준·전이를 설명 |
| /category/news | 소식과 추가 글 | /resources/news | 확인 가능한 사이트 업데이트로 범위 제한 |
| /resources/free-simulations | 대화 유형별 체험과 맞춤 제작 | /experiences | 예시, 스스로 쓰는 연습, 승인된 앱 실행을 분리 |
| /resources/case-studies | 고객별 성과와 상세 읽기 | /resources/case-studies | 가상 사례에서 누락된 교대조가 결정을 바꾸는 경우를 추가 |
| /resources/on-demand-webinars | 녹화 콘텐츠 탐색 | /resources/webinars | 3·7·5분 진행안. 녹화본 미제공 |
| /resources/ebooks | 주제별 심화 읽기 | /resources/ebooks | 규칙 한 가지를 승인자 부재 장면으로 바꾸는 실습 |
| /resources/one-pagers | 의사결정용 요약 | /resources/one-pagers | 확인액·차액·담당·승인 요청을 묶는 요약법 |
| /resources/reports | 주제별 보고서와 다운로드 | /resources/reports | 비교 집단과 누락 데이터, 현업 성과의 해석 범위 |
| /company | 제품 목적, 팀, 신뢰 근거 | /about | 면담이 막히는 순간을 훈련 단위로 쓰는 설계 철학 |
| /careers | 문화와 지역별 채용 | /careers | 가상 설계 과제와 채용 상태 명시 |
| /contact | 문의와 신뢰 근거 | /contact | 인원·장면·관찰 기준이 담긴 요청 예시 |
| /partner | 협력 문의 | /partners | 파트너와 강사의 역할을 사례 설계부터 토론까지 구분 |
| /why-us | 구매 환경별 장점, 후기와 인증 | /why-roleplayx | 같은 이관 상황을 두 번 적용하는 비교 절차 |
| /faqs | 기능·보안·도입 질문과 문의 | /faq | 실행 버튼의 조건과 상세 페이지로 이어지는 7개 추가 문답 |
| /get-a-demo | 전용 요청 양식과 평가 근거 | /contact/?interest=demo | 기존 문의로 통합. 예약·리드 전송은 환경설정에 의존 |
| /privacy-policy | 개인정보 처리 전문 | /trust-security | 브라우저 작성과 운영 앱 데이터 구분. 공식 정책 전문 미제공 |
| /terms-and-conditions | 계약 조건 전문 | 푸터 준비 중 | 승인된 약관 필요. 임의로 계약 조건을 작성하지 않음 |
| /technical-requirements | 장비·브라우저 조건 | /technical-requirements | 마이크 차단 시 글쓰기 대안과 사내 장비 사전 확인 |

## 홈에서 연결된 사례와 글 14건

상세 사례는 배경, 기존 제약, 실제 운영 방식, 지표, 다음 행동 순서로 읽힌다. 짧은 소개와 영상 페이지에는 핵심 질문과 전체 자료로 가는 링크가 먼저 나온다. 아래는 적용할 관점을 정리한 것으로 해당 회사와 RoleplayX 사이의 거래를 뜻하지 않는다.

| 검토한 자료 | 우리 콘텐츠에서 확인할 근거 |
|---|---|
| BillGO | 온보딩 중 독립 수행이 가능한 시점 |
| Zoom 인증 사례 | 동일 기준과 재시도 조건 |
| United Rentals | 제품 설명을 고객 질문으로 바꾸는지 |
| Oracle NetSuite | 대규모 교육 전 허용할 데이터 범위 |
| Zoom 인증 영상 소개 | 짧은 체험에서 상세 기준으로 넘어가는 경로 |
| iQor | 불만 상황에서 첫 응답과 후속 약속의 차이 |
| SAP Academy | 공통 기준을 유지한 개인별 피드백 |
| Calix | 제안 전 고객의 판단 기준 확인 |
| Pacira | 확약할 수 없는 내용의 구분 |
| Volksbank | 지점별 차이를 반영한 재연습 |
| OneTouch Direct | 사업 성과를 확인할 별도의 현업 지표 |
| OneVision | 복잡한 조건에서 먼저 확인할 정보 |
| GoHealth | 교육 기간과 비교 가능한 수행 자료의 구분 |
| G2 관련 제품 글 | 제삼자가 확인할 수 있는 수상 근거 |

## 남은 격차와 출시 점검

1. 실제 고객 증언·실적·수상·인증·동영상 수량은 경쟁사와 동등하지 않다. 승인된 자료가 생기면 기준 기간, 표본, 비교 조건, 고객 공개 동의와 함께 게재한다.
2. 기본 앱 진입은 augur.kr이고 설정된 VITE_ROLEPLAYX_APP_URL이 우선한다. 특정 시나리오 연결에는 이 환경변수와 서버 승인, 해당 언어와 CORS가 필요하다. 배포 후 직접 실행, 로그인 복귀, 승인 취소 시 요청서 전환을 확인한다.
3. 홈의 글쓰기와 재작성은 화면 상태로만 유지한다. 실제 고객 정보는 입력하지 않는다. 데모 요청과 라이브 연습은 독립된 경로다.
4. 상담 완료와 파일 저장은 구분한다. 실제 예약 및 문의 도착 여부, 법무 승인 문서, 다국어 고객 자료는 공개 전 운영자가 확인할 영역이다.

## 2026-12-31 추가 검토와 구현

마케팅 기준은 [5df6d1a](https://github.com/Rexmeta/mothle/tree/5df6d1a5f21ad590909f21ca054d0fc471984326)이다. 위 최초 비교표의 54개 경로를 다시 열고 본문에서 발견한 78개 링크와 추가 제품·자료 경로 26개를 조사했다. 브라우저에서 각 문서 끝으로 이동해 본문을 읽었다. 158개 URL에서 본문 문자열 기준 145개가 구별됐다. 157개에는 공통 하단의 Trust Center 문구가 있었고 데모 신청 화면은 별도 구성이었다. 리디렉션과 반복 자료가 포함되며 일부 스크롤이 끝나기 전에 본문을 읽어 최종 위치를 전부 검증하지는 못했다. 위 표는 대표 경로별 대조다. 추가 게시물은 아래 주제별로 묶었다. 블로그·작성자·분류 아카이브의 모든 페이지, 첨부 문서와 비공개 자료까지 전수 검토한 결과는 아니다.

| 비교 대상 | 기존 소개의 빈틈 | 이번 적용 | 데모에서 확인할 근거 |
|---|---|---|---|
| [제품](https://secondnature.ai/ai-role-play/) | 실습 예시에서 제작자의 판단이 보이지 않음 | 시나리오 설계, 상대만 아는 정보, 단서 조절, 평가기준을 한 면담으로 연결 | 직접 생성, 가져오기, AI 초안, 난이도 |
| [복수 페르소나](https://secondnature.ai/blog/introducing-multi-persona-role-play/) | 인물 소개만으로 행동 차이를 알기 어려움 | 같은 승인 지연을 직접 표현과 간접 표현으로 비교 | Culture Map 모의 비교와 제공사 실행 구분. 동시 다인 대화 주장은 제외 |
| [아바타](https://secondnature.ai/blog/your-ai-role-play-got-more-real-with-video-avatars/) | 음성 대화를 실제로 어떻게 검수하는지 빠짐 | 질문 뒤의 침묵, 끼어들기, 표정 동기화 점검 절차 | 기능별 모델과 아바타 연결 진단 |
| [스킬 코칭](https://secondnature.ai/ai-skills-coach/) | 첫 답변 수정만으로 새 상황에 적용하는지 알기 어려움 | 산업 5개와 솔루션 9개에서 목표를 고정하고 조건을 바꿔 두 답변 비교 | 가상 대사와 예시 답변이며 방문자 자동 채점 없음 |
| [기업](https://secondnature.ai/enterprise/) | 도입 후 IT 담당자가 무엇을 시험할지 불분명 | LTI 실행, 기준 미달·통과, 이력 대조, SCORM 옵션을 안내 | 테스트 과정과 실계정 권한 검증 필요 |
| [MCP](https://secondnature.ai/mcp/) | 외부 도구에 허용할 범위가 모호함 | 조직과 선택한 시나리오로 파일럿 범위를 정하는 예시 | 에이전트별 시나리오 범위. 특정 외부 클라이언트 호환성은 별도 검증 |
| [교육 운영](https://secondnature.ai/use-case/learning-and-development/) | 참여율과 행동 변화를 구분하기 어려움 | 접근 실패, 모호한 답변, 평가자 불일치, 새 상황 적용을 분리 | 운영자 화면 재확인 완료. 아래 후속 검토 참조 |
| [자료실](https://secondnature.ai/resources/) | 고객 사례에 대응할 검증 자료 부족 | 가상 워크숍과 검토 절차를 제공하고 추정 비용과 실제 청구액 구분 | 고객 수치, 도입 후기, 인증은 공개 동의와 증빙 확보 후 게재 |

### 로그인 화면과 소스 대조

- [시스템 관리자](https://github.com/Rexmeta/RoleplayBot/blob/753686b9e85a65d900d5a8431a0c3e97aca1d194/client/src/pages/system-admin.tsx)에서 조직, 언어, 모델, 음성 설정, 보관 기간, AI 사용량, 에이전트와 LMS 관련 화면을 확인했다. 키 조회, 외부 서비스 실행, 저장, 결제, 백업 다운로드는 하지 않았다.
- [콘텐츠 관리](https://github.com/Rexmeta/RoleplayBot/blob/753686b9e85a65d900d5a8431a0c3e97aca1d194/client/src/pages/admin-management.tsx)에서 시나리오, Culture Map, 페르소나, 평가기준, 난이도, 조직 및 카테고리, 조직별 설정, 페르소나 템플릿을 확인했다. 소개에 사용한 대화는 새로 작성했다.
- 첫 점검 당시 [운영자 대시보드](https://github.com/Rexmeta/RoleplayBot/blob/753686b9e85a65d900d5a8431a0c3e97aca1d194/client/src/pages/admin-dashboard.tsx)는 로그인 후 메뉴로 진입하고 새로고침해도 빈 화면이었으며 excellent 속성 참조 오류를 관찰했다. 코드에서 performance가 존재할 때 scoreRanges.excellent를 바로 읽는다. 응답 구조와 배포본의 일치 여부는 미확인이다. 운영자 설명은 권장 절차로 표시했다. 별도 서비스 수정 시 집계가 없는 경우와 응답 오류를 분리하고, 점수 분포가 없어도 다른 탭을 사용할 수 있는지 관리자와 제한된 운영자 계정으로 각각 시험한다.

### 적용 범위

기존 메뉴를 유지했다. 홈·제품·솔루션·기술·신뢰·가격·자료 등 20개 경로에서 해당 주제를 첫 화면으로 여는 역할별 안내를 제공한다. 14개 산업 및 솔루션 경로의 추가 대화와 기업용 경로가 한 번 겹쳐 언어별 33개 경로에 변화가 있다. 한국어·영어·중국어·일본어가 동일한 흐름을 사용한다. 예시는 브라우저에서만 전환되며 관리자 API를 호출하지 않는다.

## 운영자 대시보드 복구 후 재점검과 홈 개편

[RoleplayBot 수정 커밋](https://github.com/Rexmeta/RoleplayBot/commit/12c1da9c34a953de5600f8d88f728fc9d8fb50b7) 확인 후 운영 사이트에서 다시 로그인했다. 프로필 메뉴로 진입해 참석자 목록과 분석 화면이 렌더링되는 것을 확인했다. 이전 빈 화면은 재현되지 않았다. 첫 진입 시 데이터가 나타나기까지 대기 시간이 있었다. 일부 차트는 데이터 없음 상태였다. 화면 확인 후 로그아웃했다.

| 운영자가 보는 근거 | 교육 운영에서의 질문 | 홈페이지 반영 |
|---|---|---|
| 개요의 신규·재방문 인원, 참석자별 완료 세션과 마지막 훈련일 | 반복 실습을 안내할 대상은 누구인가 | 참여 현황과 조건을 바꾼 후속 실습 |
| 성과의 평가 완료율, 점수 분포, 난이도, 루브릭 | 같은 조건에서 어떤 발언을 다시 볼 것인가 | 점검 시간을 합의한 표현을 확인하는 코칭 예시 |
| 시나리오별 평균 점수, 세션 수, 난이도, 페르소나 수 | 과제 난이도 때문에 평균이 달라졌는가 | 난이도와 기준을 유지한 페르소나 변경 제안 |
| 트렌드의 일일 사용량과 성과, 감정 탭의 난이도·시나리오·페르소나 구분 | 실습 조건에 따라 관찰 결과가 달라지는가 | 감정이나 성격 유형으로 역량을 단정하지 않음 |

홈에서 팀장 면담의 두 답변을 고르면 서로 다른 반응과 코칭 문구를 보여준다. 운영자 예시는 홈과 학습 분석 페이지에서 같은 구성 요소를 사용한다. 데모 차트의 구간과 수치는 설명용으로 만든 값이며 실제 사용 통계나 고객 성과가 아니다. 세 가지 관점의 단위는 각각 인원, 평가 완료 세션 수, 시나리오별 평균 점수다. 추천 활동은 운영 방법을 설명하기 위해 작성했다. 관리자 API를 호출하거나 개인 데이터를 복제하지 않는다.
