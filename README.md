# 클리프 부스: 카페 랜딩페이지 + 단골 관리 (개인 사이드 프로젝트)

> 포트폴리오용 **가상 매장**입니다. 실제 매장·서비스, 영화·배급사와 관계없습니다.

**배포:** https://local-cafe-landing.vercel.app (Vercel, `main` 푸시 시 자동 배포)

동네 매장 홈페이지에 흔히 필요한 두 가지를 한 화면에 담았습니다.

1. **손님 화면**: 눌러 보는 단골 카드, 스크롤하면 커피머신에서 에스프레소가 내려와 아메리카노와 아인슈페너가 만들어지는 장면(원두·로스팅·산미·바디 정보 포함, 예시 값), 메뉴, 영업시간, 단골 등록(개인정보 필수 동의 / 광고 알림 선택 동의 분리)
2. **사장님 화면**
   - 단골: 번호 뒷자리·이름 검색, 스탬프 적립 → 10개 시 쿠폰 자동 전환, 쿠폰 사용, 잘못 누른 동작 되돌리기, 광고 수신 동의 해제, 삭제
   - 이벤트 알림: 동의한 단골에게만, (광고) 표시와 수신 거부 안내를 붙여 작성. 밤 9시~아침 8시에는 막음. 쿠폰 함께 주기
   - 기록: 적립·쿠폰 이력, 보낸 알림

알림은 **데모라 실제로 보내지 않고 기록만 남깁니다.**

화면은 1969년 LA의 간판과 영화 타이틀 화면을 소재로 새로 만들었습니다. 가게와 대표 메뉴 두 개(클리프 부스, 릭 달튼)의 이름은 영화 〈원스 어폰 어 타임 인 할리우드〉의 가상 인물 이름에서 따왔고(실존 인물 이름은 쓰지 않음), 영화의 장면·대사·로고·배우 이미지는 쓰지 않았습니다.

## 기술

React 19 + Vite, styled-components(CSS-in-JS), GSAP + ScrollTrigger(스크롤 연출), localStorage, Pretendard(페이지 글자 서브셋 + 다이내믹 서브셋), Black Han Sans(제목)·Shrikhand(로고) 서브셋

### 스크롤 연출

- 토스 홈페이지의 방식(둥근 틀이 넓어짐, 화면을 고정하고 장면 전환, 제목이 흐릿하게 떠오름)을 참고해 영화의 아이리스 전환으로 새로 만들었습니다.
- GSAP은 첫 화면을 그린 뒤 따로 불러오고 섹션별로 나눠 준비합니다(`src/motion.js`).
- "움직임 줄이기"를 켠 기기에서는 연출 없이 내용만 차례로 보여 줍니다.
- 사장님 화면은 계산대에서 자주 쓰는 화면이라 등장 연출을 넣지 않았습니다.

## 실행

```bash
npm install
npm run dev
```

## 점검

```bash
npm test                           # 단위 테스트 36개 (스탬프·쿠폰, 되돌리기, 검색, 알림, 번호, 저장)
npm run build && npm run preview   # http://localhost:4173
npm run check                      # 다른 터미널에서. 화면 점검 60개 항목 (Chrome 필요)
npm run lighthouse                 # preview를 끄고 실행. 3회 측정해 기준 점수 확인
```

GitHub에 push하면 `.github/workflows/check.yml`이 위 순서대로 실행하고, 하나라도 실패하면 실패로 표시합니다. Lighthouse 기준은 성능 90점 이상, 접근성·권장사항·SEO 100점입니다(`lighthouserc.json`).

문구를 바꾸면 `python scripts/subset-font.py`(fonttools, brotli 필요)로 폰트 서브셋을 다시 만듭니다.

## 실제 매장에서 쓰려면

운영 규칙은 화면과 떨어진 `src/shop.js`에, 저장은 `src/storage.js`에 모아 뒀습니다. 아직 없는 것은 아래와 같습니다.

| 필요한 것 | 이유 |
|---|---|
| 서버·DB, 사장님 로그인 | 지금은 이 브라우저에만 저장되고, 누구나 사장님 화면을 열 수 있음 |
| 카카오 비즈니스 채널(사업자 인증)과 발송 대행사 연동 | 가입·쿠폰 안내는 검수받은 템플릿의 알림톡으로 발송 |
| 광고용 발송 수단(브랜드 메시지 또는 문자) | 이벤트 같은 광고는 알림톡으로 보낼 수 없음 |
| 되돌리기 시간이 지난 뒤 발송 | 잘못 누른 적립의 안내가 나가지 않게 |
| 개인정보 처리방침, 광고 동의 2년마다 확인, 무료 수신 거부 번호 | 법에서 정한 의무 |

## AI 사용과 검수

| 구분 | 도구 | 쓴 곳 |
|---|---|---|
| AI 코딩 도구 | **Claude Code** | 초안 작성, 수정, 점검 스크립트 작성 |
| 단위 테스트 | Vitest 5.1 (`src/*.test.js`) | 스탬프·쿠폰, 되돌리기, 검색, 알림 규칙, 번호, 저장 36개 |
| 점검 | Playwright 1.66 (`scripts/check.mjs`) | 화면 폭·등록·스탬프·키보드·알림·스크롤 연출 등 60개 항목 |
| 측정 | Lighthouse 12.8 (모바일) | 성능·접근성·권장사항·SEO 전후 비교 |
| 자동 실행 | GitHub Actions, Lighthouse CI 0.18 | push마다 테스트·점검·기준 점수 확인 |
| 폰트 서브셋 | fonttools 4.69 (`scripts/subset-font.py`) | 페이지 글자만 담은 폰트 생성 |

AI가 만든 초안을 어떻게 확인했고 무엇을 고쳤는지는 [VERIFY.md](./VERIFY.md)에 "찾은 주체"(본인 / AI 점검)를 나눠 남겼습니다. 원인을 찾은 과정은 [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)에 6건을 골라 정리했습니다.

## 라이선스

- 스크롤 연출: [GSAP](https://gsap.com/standard-license) (Standard "no charge" 라이선스), 스타일: [styled-components](https://styled-components.com) (MIT)
- 폰트: [Pretendard](https://github.com/orioncactus/pretendard) (SIL Open Font License 1.1, `src/fonts/OFL-Pretendard.txt`). `src/fonts/pretendard-page.woff2`는 이 페이지에 쓰인 글자만 남긴 서브셋입니다.
- 제목: [Black Han Sans](https://github.com/zesstype/Black-Han-Sans), 로고: [Shrikhand](https://fonts.google.com/specimen/Shrikhand) (SIL Open Font License 1.1, `src/fonts/OFL-*.txt`). 둘 다 같은 방식의 서브셋입니다.
