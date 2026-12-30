export const tablet = '@media (max-width: 960px)';
export const mobile = '@media (max-width: 640px)';
export const tiny = '@media (max-width: 360px)';
export const hover = '@media (hover: hover) and (pointer: fine)';
export const reduced = '@media (prefers-reduced-motion: reduce)';

// 스크롤 연출 조건. 움직임 줄이기를 켰거나 화면이 낮으면(가로로 눕힌 휴대폰) 연출 없이 내용만 차례로 보여 준다.
export const MOTION = '(prefers-reduced-motion: no-preference)';
export const STAGE = `${MOTION} and (min-height: 600px)`;
