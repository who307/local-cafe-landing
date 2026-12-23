# 골목온도 커피 — 동네 카페 랜딩페이지 + 단골 관리 (개인 샘플)

> 포트폴리오용 **가상 매장**입니다. 실제 매장·서비스와 관계없습니다.

**배포:** https://local-cafe-landing.vercel.app (Vercel, `main` 푸시 시 자동 배포)

동네 매장 홈페이지에 흔히 필요한 두 가지를 한 화면에 담았습니다.

1. **손님 화면**: 메뉴, 영업시간, 단골 등록(개인정보 필수 동의 / 문자 수신 선택 동의 분리)
2. **사장님 화면**: 등록한 단골 목록(번호 가림), 스탬프 적립 → 10개 시 쿠폰 자동 전환, 쿠폰 사용

## 기술

React 19 + Vite, CSS(라이브러리 없음), localStorage, Pretendard(페이지 글자 서브셋 + 다이내믹 서브셋)

## 실행

```bash
npm install
npm run dev
```

## 점검

```bash
npm run build && npm run preview   # http://localhost:4173
node scripts/check.mjs http://localhost:4173/   # 41개 항목 (Chrome 필요)
```

문구를 바꾸면 `python scripts/subset-font.py`(fonttools, brotli 필요)로 폰트 서브셋을 다시 만듭니다.

## AI 사용과 검수

| 구분 | 도구 | 쓴 곳 |
|---|---|---|
| AI 코딩 도구 | **Claude Code** | 초안 작성, 수정, 점검 스크립트 작성 |
| AI 모델 | **Claude Opus 5.5** (`claude-opus-5-5`) | Claude Code에서 사용한 모델 |
| 점검 | Playwright 1.66 (`scripts/check.mjs`) | 화면 폭·등록·스탬프·키보드 등 41개 항목 |
| 측정 | Lighthouse 12.8 (모바일) | 성능·접근성·권장사항·SEO 전후 비교 |
| 폰트 서브셋 | fonttools 4.69 (`scripts/subset-font.py`) | 페이지 글자만 담은 폰트 생성 |

AI가 만든 초안을 어떻게 확인했고 무엇을 고쳤는지는 [VERIFY.md](./VERIFY.md)에 "찾은 주체"(본인 / AI 점검)를 나눠 남겼습니다.

## 라이선스

- 폰트: [Pretendard](https://github.com/orioncactus/pretendard) (SIL Open Font License 1.1, `src/fonts/OFL-Pretendard.txt`). `src/fonts/pretendard-page.woff2`는 이 페이지에 쓰인 글자만 남긴 서브셋입니다.
