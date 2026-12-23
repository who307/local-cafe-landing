# AI 초안 검수 기록 (VERIFY)

AI(Claude Code)가 만든 초안을 사람이 어떻게 확인하고 고쳤는지 남기는 기록입니다.
"누가 찾았는지"를 칸으로 나눠, AI 스스로 찾은 것과 제가 검수해 찾은 것을 섞지 않습니다.

## 0. 초안 범위 (2026-12-23, Claude Code)

- 랜딩페이지: 히어로 · 메뉴 6종 · 단골 등록 폼 · 오시는 길/영업시간
- 사장님 화면: 단골 목록(번호 가림) · 스탬프 적립(10개 → 쿠폰 자동 전환) · 쿠폰 사용 · 삭제
- SEO/GEO: `lang="ko"`, meta description, og 태그, JSON-LD `CafeOrCoffeeShop`(영업시간 포함)
- 데이터: localStorage에만 저장 (서버 전송 없음)

## 1. 확인 방법 체크리스트

| # | 확인 항목 | 방법 | 결과 |
|---|---|---|---|
| 1 | 빌드 | `npm run build` | 통과 (AI 실행) |
| 2 | 화면 깨짐 | 브라우저 1280px / 768px / 375px | |
| 3 | 단골 등록 흐름 | 빈 값 제출 → 오류 문구, 정상 등록, 같은 번호 재등록 | |
| 4 | 스탬프 → 쿠폰 전환 | 사장님 화면에서 +스탬프 반복, 10개째 동작 | |
| 5 | 새로고침 후 유지 | 등록 → 새로고침 → 사장님 화면 | |
| 6 | 키보드 사용 | Tab만으로 등록 완료, 포커스 표시 | |
| 7 | Lighthouse (모바일) | `npm run preview` 빌드본 기준 (개발 서버 X) | 초안 100/96/100/91 → 수정 후 100/100/100/100 (CLI 측정) |
| 8 | 구조화 데이터 | Google 리치 결과 테스트 또는 schema.org 검사기 (배포 후) | |

## 2. 발견한 문제와 수정 (Trace)

| # | 찾은 주체 | 어디서 | 문제 | 원인 | 수정 | 전 → 후 |
|---|---|---|---|---|---|---|
| 1 | AI 자체 점검 | `JoinForm.jsx` import | 존재하지 않는 `STAMP_GOAL_TEXT`를 storage.js에서 가져옴 | 초안 작성 중 쓰지 않을 이름을 남김 | import에서 제거 | 빌드 전 수정 |
| 2 | 본인 (Lighthouse 감점 항목을 화면에서 확인) | 히어로 소제목 `.eyebrow`, 메뉴 배지 `.badge` | 주황 글씨가 흐림. 대비 3.27:1 / 2.9:1 (기준 4.5:1) | 장식용 주황 `--accent`를 글자색에도 그대로 씀 | 글자용 `--accent-text: #9a4f1e` 분리 (장식용 색은 유지) | 접근성 96 → 100 |
| 3 | Lighthouse (SEO) | `/robots.txt` | robots.txt 요청에 index.html이 응답 (38개 오류) | `public/robots.txt` 없음 → SPA 서버가 HTML로 대체 | `public/robots.txt` 추가 | SEO 91 → 100 |

> 분류: 화면(레이아웃) / 동작(로직) / 접근성 / SEO·GEO / 데이터·개인정보

## 3. Lighthouse 전후

| 항목 | 초안 | 수정 후 |
|---|---|---|
| Performance | 100 | 100 |
| Accessibility | 96 | 100 |
| Best Practices | 100 | 100 |
| SEO | 91 | 100 |

- 초안 측정: 2026-12-23, Claude Code가 Lighthouse CLI 12(모바일, headless)로 `npm run preview` 빌드본을 측정. 브라우저 DevTools 측정은 실패해 CLI로 대신함
- 개발 서버(`npm run dev`)에서 처음 잰 점수 65는 압축 전 코드 기준이라 비교에서 뺌
- 감점 항목: 색 대비 부족(`.eyebrow` 3.27:1, `.badge` 2.9:1, 기준 4.5:1), robots.txt 없음(서버가 index.html을 돌려줘 38개 오류)

## 4. 다음에 다시 쓸 것

- 이 체크리스트(1번 표)는 다음 랜딩페이지 작업에도 그대로 씁니다.
- 색: 장식용 색과 글자용 색을 처음부터 나눠 정하고, 글자색은 4.5:1 이상인지 먼저 계산
- SPA 배포 전 `public/robots.txt` 확인
- Lighthouse는 개발 서버가 아니라 빌드본으로 측정
