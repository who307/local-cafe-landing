import { useLayoutEffect, useRef } from 'react';
import styled from 'styled-components';
import { STAMP_GOAL } from '../data.js';
import { loadGsap } from '../motion.js';
import { MOTION, mobile } from '../styles/media.js';

// 단골 카드. 첫 화면 체험과 등록 완료 화면이 같이 쓴다. pressed는 방금 찍은 칸 번호(찍히는 움직임용).
export default function StampCard({ stamps, pressed = null }) {
  const card = useRef(null);

  useLayoutEffect(() => {
    if (!pressed || !window.matchMedia(MOTION).matches) return;
    let context;
    let gone = false;
    loadGsap().then(({ gsap }) => {
      if (gone) return;
      context = gsap.context(() => {
        const seals = gsap.utils.toArray('[data-seal]', card.current);
        // 도장이 내려찍히고, 닿는 순간 카드가 눌린다
        const tl = gsap.timeline()
          .from(seals[pressed - 1], { scale: 1.9, opacity: 0, duration: 0.16, ease: 'power2.in' })
          .fromTo(card.current, { scale: 0.975, rotation: 0.6 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.45)' });
        if (pressed === STAMP_GOAL) {
          tl.to(seals, { keyframes: { y: [0, -16, 0], rotation: [0, 14, 0] }, duration: 0.45, stagger: 0.05, ease: 'power2.out' }, 0.25);
        }
      });
    });
    return () => { gone = true; context?.revert(); }; // 빠르게 이어 눌러도 앞 움직임은 끝난 상태로 정리된다
  }, [pressed]);

  return (
    <Card ref={card} aria-hidden="true">
      <Title>{STAMP_GOAL}컷 찍으면 한 잔 공짜</Title>
      <Slots>
        {Array.from({ length: STAMP_GOAL }, (_, i) => (
          <Slot key={i} $filled={i < stamps}>
            {i < stamps ? <Tilt><Seal data-seal>컷</Seal></Tilt> : i + 1}
          </Slot>
        ))}
      </Slots>
    </Card>
  );
}

const Card = styled.div`
  width: 100%; padding: 20px 24px 24px;
  background: var(--red); color: var(--yellow); border-radius: var(--r-lg);
  ${mobile} { padding: 16px 20px 20px; }
`;
const Title = styled.p`font-family: var(--font-display); font-size: 1.75rem; line-height: 1.2;`;
const Slots = styled.div`
  display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin-top: 12px;
  ${mobile} { gap: 8px; }
`;
// 도장 기울기는 자리마다 다르게. GSAP이 쓰는 transform과 겹치지 않게 바깥에서 돌린다.
const Tilt = styled.span`display: grid; width: calc(100% + 4px); rotate: -8deg;`;
const Slot = styled.span`
  display: grid; place-items: center; aspect-ratio: 1; border-radius: 50%;
  border: 2px dashed ${(p) => (p.$filled ? 'transparent' : 'var(--yellow)')};
  color: var(--paper); font-weight: 700;
  &:nth-child(3n) ${Tilt} { rotate: 6deg; }
  &:nth-child(4n) ${Tilt} { rotate: -16deg; }
`;
const Seal = styled.span`
  display: grid; place-items: center; aspect-ratio: 1; border-radius: 50%;
  background: var(--yellow); color: var(--black);
  font-family: var(--font-display); font-weight: 400; font-size: clamp(1.5rem, 4vw, 2.5rem); line-height: 1;
`;
