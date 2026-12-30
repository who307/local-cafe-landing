import { createGlobalStyle } from 'styled-components';
import pretendard from '../fonts/pretendard-page.woff2';
import blackHan from '../fonts/blackhan-page.woff2';
import shrikhand from '../fonts/shrikhand-logo.woff2';
import { mobile } from './media.js';

// 색은 CSS 변수로 둔다. 어두운 면에서 포커스 색(--focus)만 바꾸는 식으로 부분 교체하기 쉽다.
// 폰트는 페이지 글자만 담은 서브셋(scripts/subset-font.py로 생성). 없는 글자는 Pretendard 다이내믹 서브셋이 맡는다.
export default createGlobalStyle`
  @font-face {
    font-family: 'Pretendard Page';
    src: url(${pretendard}) format('woff2-variations');
    font-weight: 45 920;
    font-style: normal;
    font-display: swap;
  }
  @font-face {
    font-family: 'Black Han Page';
    src: url(${blackHan}) format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }
  @font-face {
    font-family: 'Shrikhand Logo';
    src: url(${shrikhand}) format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }

  :root {
    --font-body: 'Pretendard Page', 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif;
    --font-display: 'Black Han Page', var(--font-body);
    --font-logo: 'Shrikhand Logo', var(--font-body);

    --yellow: #f7b718;     /* 간판 */
    --yellow-soft: #fde3a0;
    --black: #1a1310;      /* 필름 */
    --black-soft: #2f2520;
    --red: #b3200f;        /* 타이틀 */
    --red-deep: #8f170a;
    --teal: #155e66;       /* 수영장 */
    --paper: #fdfbf7;
    --ink: var(--black);
    --muted: #5e5148;
    --muted-dark: #d9cbbd; /* 검정 위 보조 글자 */
    --line: #d8ccbd;
    --focus: var(--teal);

    --header-h: 64px;
    --r-lg: 12px;
    --r-md: 8px;
    --ease-out: cubic-bezier(0.23, 1, 0.32, 1);

    font-family: var(--font-body);
    color: var(--ink);
    background: var(--paper);
    line-height: 1.6;
    word-break: keep-all;

    ${mobile} { --header-h: 108px; }
  }

  * { box-sizing: border-box; }
  html { scroll-padding-top: var(--header-h); }
  html, body { overflow-x: clip; }
  body { margin: 0; }
  h1, h2, h3, p, dl, dd { margin: 0; }
  ul, ol { margin: 0; padding: 0; list-style: none; }
  a { color: inherit; }
  a, button, input, label { touch-action: manipulation; }
  address { font-style: normal; }
  h1, h2, h3 { text-wrap: balance; overflow-wrap: break-word; min-width: 0; }
  :focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
`;
