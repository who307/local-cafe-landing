import { useId } from 'react';
import styled, { keyframes } from 'styled-components';
import { SHOP_EN } from '../data.js';
import { MOTION } from '../styles/media.js';

const INK = '#1a1310';
const STEEL = '#d9cbbd';
const GLASS = 'M158 352 H322 L306 546 Q305 560 291 560 H189 Q175 560 174 546 Z';
const WAVE = 128; // 물결 한 칸. 이만큼 옆으로 밀면 이어져 보인다
const wave = (y) => `M-${WAVE} ${y} ${`q32 -9 64 0 t64 0 `.repeat(6)} V720 H-${WAVE} Z`;

// 다 채워진 모습이 기본값이고(움직임 줄이기에서 그대로 보인다), 채워지는 과정은 BrewStory가 GSAP으로 되감아 보여 준다.
// shotTop: 다 채운 커피의 높이, creamTop: 그 위에 올린 크림의 높이
const FILL = {
  americano: { shotTop: 384 },
  einspanner: { shotTop: 424, creamTop: 374 },
};

export default function Machine({ kind }) {
  const id = useId();
  const { shotTop, creamTop } = FILL[kind];
  return (
    <svg viewBox="0 0 480 640" aria-hidden="true" stroke={INK} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${id}-glass`}><path d={GLASS} /></clipPath>
        <clipPath id={`${id}-pour`}><rect x="200" y="268" width="80" height="285" /></clipPath>
        <clipPath id={`${id}-cream`}><rect x="280" y="302" width="26" height="250" /></clipPath>
      </defs>

      {/* 몸통, 받침 */}
      <rect x="84" y="150" width="312" height="430" fill="#f7b718" />
      <rect x="36" y="570" width="408" height="56" rx="14" fill="#b3200f" />
      <path d="M96 570 H384" stroke={STEEL} />
      <rect x="36" y="24" width="408" height="150" rx="30" fill="#b3200f" />
      <text x="74" y="116" fill="#f7b718" stroke="none" fontFamily="var(--font-logo)" fontSize="44">{SHOP_EN}</text>
      {/* 압력계와 추출 램프 */}
      <circle cx="372" cy="80" r="32" fill="#fdfbf7" strokeWidth="8" />
      <path data-needle d="M372 80 V60" strokeWidth="6" />
      <circle cx="372" cy="142" r="9" fill="#5e5148" strokeWidth="6" />
      <circle data-lamp cx="372" cy="142" r="9" fill="#f7b718" strokeWidth="6" opacity="0" />
      {/* 추출구와 손잡이 */}
      <rect x="182" y="174" width="116" height="26" fill={INK} />
      <rect x="22" y="208" width="140" height="24" rx="12" fill={INK} />
      <path d="M160 200 H320 L300 240 H180 Z" fill={STEEL} />
      <path d="M212 240 V264 M268 240 V264" strokeWidth="18" />
      <path d="M212 242 V262 M268 242 V262" stroke={STEEL} strokeWidth="6" />

      {/* 잔 */}
      <path d={GLASS} fill="#fdfbf7" opacity="0.5" stroke="none" />
      <g clipPath={`url(#${id}-pour)`} stroke="none">
        <g data-stream transform="translate(0 300)">
          <rect x="206" y="262" width="12" height="300" rx="6" fill="#4a2413" />
          <rect x="262" y="262" width="12" height="300" rx="6" fill="#4a2413" />
        </g>
      </g>
      {creamTop && (
        <g clipPath={`url(#${id}-cream)`} stroke="none">
          <rect data-cream-stream x="286" y="300" width="14" height="250" fill="#fdfbf7" transform="translate(0 260)" />
        </g>
      )}
      <g clipPath={`url(#${id}-glass)`} stroke="none">
        {creamTop && <g data-cream><Wave d={wave(creamTop)} fill="#fdfbf7" $slow /></g>}
        <g data-shot>
          <Wave d={wave(shotTop)} fill="#c98a3a" />
          <Wave d={wave(shotTop + 10)} fill="#3a1d10" $slow />
        </g>
        <g data-base><Wave d={wave(610)} fill="#a9d6d9" $slow /></g>
        {/* 떨어진 에스프레소가 물속으로 번지는 모양 */}
        <g fill="#6b3a20">
          {[[212, 26], [268, 22], [238, 32]].map(([x, r]) => <ellipse key={x} data-plume cx={x} cy="470" rx={r} ry={r * 1.3} opacity="0" />)}
        </g>
        <path d="M184 372 L196 536" stroke="#fdfbf7" strokeWidth="9" opacity="0.45" />
      </g>
      <path d={GLASS} fill="none" />

      {/* 크림 저그. 주둥이(300, 300)를 축으로 기울여 붓는다 */}
      {creamTop && (
        <g data-jug opacity="0">
          <path d="M392 318 q38 4 32 36 q-5 16 -27 12" fill="none" />
          <path d="M296 298 L392 300 L400 372 Q400 382 390 382 H324 Q314 382 314 372 L312 318 Z" fill={STEEL} />
        </g>
      )}
    </svg>
  );
}

// 화면에 보이는 동안에만(data-live) 물결이 흐른다
const flow = keyframes`to { transform: translateX(${WAVE}px); }`;
const Wave = styled.path`
  @media ${MOTION} {
    animation: ${flow} ${(p) => (p.$slow ? 4.2 : 2.8)}s linear infinite paused;
    [data-live] & { animation-play-state: running; }
  }
`;
