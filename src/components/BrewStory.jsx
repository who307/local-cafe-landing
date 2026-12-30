import { useRef } from 'react';
import styled, { css } from 'styled-components';
import { BREWS, MENU, won } from '../data.js';
import { useMotion } from '../motion.js';
import { STAGE, mobile } from '../styles/media.js';
import { Container, SrOnly } from '../styles/ui.js';
import Machine from './Machine.jsx';

// 화면을 고정한 채 스크롤하면 에스프레소가 내려와 물에 채워지고(아메리카노),
// 잔에서 원이 퍼지며 다음 잔으로 바뀐 뒤 다시 채우고 크림을 올린다(아인슈페너).
// 두 장면의 커피머신이 같은 자리에 겹쳐 있어서, 머신은 그대로고 잔과 배경만 바뀌는 것처럼 보인다.
export default function BrewStory() {
  const root = useRef(null);

  useMotion(({ gsap, ScrollTrigger }) => {
    gsap.matchMedia().add(STAGE, () => {
      const brews = gsap.utils.toArray('[data-brew]', root.current);
      const part = (i, name) => brews[i].querySelectorAll(`[data-${name}]`);

      ScrollTrigger.create({
        trigger: root.current, start: 'top bottom', end: 'bottom top',
        onToggle: ({ isActive }) => root.current?.toggleAttribute('data-live', isActive),
      });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
      });

      // 추출 한 번: 램프·압력계 → 줄기가 떨어짐 → 수면이 오르며 번짐 → 줄기가 끊김
      const pour = (i, at) => {
        tl.fromTo(part(i, 'lamp'), { opacity: 0 }, { opacity: 1, duration: 0.05 }, at)
          .fromTo(part(i, 'needle'), { rotation: -110, svgOrigin: '372 80' }, { rotation: 60, svgOrigin: '372 80', duration: 0.25, ease: 'power2.out' }, at)
          .fromTo(part(i, 'stream'), { y: -300 }, { y: 0, duration: 0.25, ease: 'power1.in' }, at + 0.1)
          .fromTo(part(i, 'shot'), { y: i ? 104 : 92 }, { y: 0, duration: 1 }, at + 0.3)
          .fromTo(part(i, 'base'), { y: i ? -100 : -150 }, { y: 0, duration: 1, ease: 'power1.in' }, at + 0.3)
          .fromTo(part(i, 'plume'), { y: -30, scale: 0.4, opacity: 0, transformOrigin: '50% 50%' },
            { keyframes: { opacity: [0, 0.75, 0] }, y: 70, scale: 1.7, duration: 0.7, stagger: 0.12 }, at + 0.32)
          .to(part(i, 'stream'), { y: 300, duration: 0.25, ease: 'power1.in' }, at + 1.15)
          .to(part(i, 'needle'), { rotation: -110, svgOrigin: '372 80', duration: 0.25 }, at + 1.15)
          .to(part(i, 'lamp'), { opacity: 0, duration: 0.05 }, at + 1.35);
      };

      // 원은 잔 가운데에서 퍼진다. 화면 크기마다 잔 위치가 달라서 그때그때 잰다
      const iris = (size) => () => {
        const glass = brews[0].querySelector('[data-base]').parentNode.getBoundingClientRect();
        const cup = brews[0].querySelector('svg').getBoundingClientRect();
        const box = brews[0].getBoundingClientRect();
        const x = glass.width ? cup.left + cup.width / 2 - box.left : box.width / 2;
        return `circle(${size}% at ${Math.round(x)}px ${Math.round(cup.top - box.top + cup.height * 0.71)}px)`;
      };

      pour(0, 0.05);
      tl.fromTo(brews[1], { clipPath: iris(0) }, { clipPath: iris(150), duration: 0.9, ease: 'power1.in' }, 1.65)
        .to(part(0, 'line'), { y: -60, duration: 0.7, stagger: 0.05 }, 1.65)
        .fromTo(part(1, 'line'), { y: 90 }, { y: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out' }, 2);
      pour(1, 2.6);
      // 저그가 들어와 기울고, 크림이 커피 위에 쌓인 뒤 물러난다
      const jug = { svgOrigin: '300 300' };
      tl.fromTo(part(1, 'jug'), { x: 150, rotation: 0, opacity: 0, ...jug }, { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out', ...jug }, 4)
        .to(part(1, 'jug'), { rotation: -42, duration: 0.25, ease: 'power1.inOut', ...jug }, 4.25)
        .fromTo(part(1, 'cream-stream'), { y: -255 }, { y: 0, duration: 0.2, ease: 'power1.in' }, 4.42)
        // 붓기 전에는 커피 수면이 낮아서 크림이 비쳐 보인다 → 닿는 순간 나타나게 한다
        .fromTo(part(1, 'cream'), { opacity: 0 }, { opacity: 1, duration: 0.01 }, 4.55)
        .fromTo(part(1, 'cream'), { y: 72 }, { y: 0, duration: 0.8 }, 4.55)
        .to(part(1, 'cream-stream'), { y: 260, duration: 0.2, ease: 'power1.in' }, 5.2)
        .to(part(1, 'jug'), { rotation: 0, duration: 0.2, ...jug }, 5.2)
        .to(part(1, 'jug'), { x: 150, opacity: 0, duration: 0.25, ease: 'power1.in', ...jug }, 5.4);
      tl.to({}, { duration: 0.3 }); // 다 채워진 모습을 잠깐 보여 준다
    });
  }, root);

  return (
    <Track ref={root} aria-labelledby="brew-title" data-testid="brew">
      <SrOnly as="h2" id="brew-title">에스프레소를 내려 만드는 커피</SrOnly>
      <Stage>
        {BREWS.map(({ id, title, ...spec }, i) => {
          const item = MENU.find((m) => m.id === id);
          return (
            <Brew key={id} data-brew={id} $tone={TONES[i]}>
              <Inner>
                <Copy>
                  <Name data-line><strong>{item.name}</strong> {item.kind} {won(item.price)}</Name>
                  <Title data-line>{title}</Title>
                  <Specs data-line>
                    <div><dt>원두</dt><dd>{spec.beans}</dd></div>
                    <div><dt>로스팅</dt><dd>{spec.roast}</dd></div>
                    <div><dt>산미</dt><dd><Score value={spec.acidity} /></dd></div>
                    <div><dt>바디</dt><dd><Score value={spec.body} /></dd></div>
                  </Specs>
                </Copy>
                <Picture><Machine kind={id} /></Picture>
              </Inner>
            </Brew>
          );
        })}
      </Stage>
    </Track>
  );
}

function Score({ value }) {
  return (
    <Dots>
      <SrOnly>5점 중 {value}점</SrOnly>
      {[1, 2, 3, 4, 5].map((n) => <Dot key={n} $on={n <= value} aria-hidden="true" />)}
    </Dots>
  );
}

const TONES = [
  css`background: var(--yellow-soft); color: var(--ink); --name: var(--red);`,
  css`background: var(--teal); color: var(--paper); --name: var(--yellow);`,
];

const Track = styled.section`
  position: relative;
  @media ${STAGE} { height: 560svh; }
`;
const Stage = styled.ol`
  @media ${STAGE} {
    position: sticky; top: var(--header-h);
    height: calc(100svh - var(--header-h)); overflow: clip;
  }
`;
const Brew = styled.li`
  ${(p) => p.$tone}
  padding: 64px 0;
  @media ${STAGE} {
    position: absolute; inset: 0; padding: 0;
    & + & { clip-path: circle(0%); }
  }
`;
const Inner = styled(Container)`
  height: 100%;
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 24px;
  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); gap: 0;
  }
`;
const Copy = styled.div`
  display: grid; gap: 20px;
  @media (max-width: 960px) { order: 2; align-self: start; gap: 12px; padding-top: 8px; }
`;
const Name = styled.p`
  font-size: 1.125rem; font-weight: 700;
  strong { margin-right: 8px; font-family: var(--font-display); font-weight: 400; font-size: clamp(1.625rem, 3vw, 2.5rem); line-height: 1.1; color: var(--name); }
  ${mobile} { font-size: 1rem; }
`;
const Title = styled.h3`
  font-family: var(--font-display); font-weight: 400; font-size: clamp(2rem, 5.4vw, 4.5rem); line-height: 1.1; max-width: 8em;
`;
const Specs = styled.dl`
  display: grid; grid-template-columns: auto auto; justify-content: start; gap: 16px 48px; margin-top: 12px;
  dt { font-size: 0.95rem; font-weight: 600; }
  dd { font-size: 1.25rem; font-weight: 800; line-height: 1.4; }
  ${mobile} { gap: 8px 20px; margin-top: 0; dt { font-size: 0.875rem; } dd { font-size: 1rem; } }
`;
const Dots = styled.span`display: inline-flex; gap: 6px; position: relative;`;
const Dot = styled.span`
  width: 16px; height: 16px; border-radius: 50%; border: 2px solid currentColor;
  background: ${(p) => (p.$on ? 'currentColor' : 'transparent')};
`;
const Picture = styled.div`
  display: grid; place-items: center; height: 100%; min-height: 0;
  svg { display: block; width: 100%; height: min(76svh, 660px); }
  @media (max-width: 960px) { svg { height: 42svh; } }
  ${mobile} { svg { height: 40svh; } }
`;
