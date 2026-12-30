import { useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { MENU, SHOP_EN, STAMP_GOAL, won } from '../data.js';
import { useMotion } from '../motion.js';
import { MOTION, mobile, tablet } from '../styles/media.js';
import { Button, Container } from '../styles/ui.js';
import StampCard from './StampCard.jsx';

export default function Hero() {
  // 카드를 눌러 보는 체험용 숫자. 저장하지 않는다.
  const [stamps, setStamps] = useState(7);
  const [pressed, setPressed] = useState(null);
  const full = stamps === STAMP_GOAL;
  const root = useRef(null);

  const press = () => {
    const next = full ? 0 : stamps + 1;
    setStamps(next);
    setPressed(next || null);
  };

  // 둥근 틀이 화면 끝까지 넓어지고, 가게 이름과 카드는 서로 다른 속도로 올라간다
  useMotion(({ gsap }) => {
    gsap.matchMedia().add(MOTION, () => {
      // inset() 문자열째로 움직이면 브라우저가 값을 줄여 써서(16px 16px → 16px) 네 변이 어긋난다 → 변수로 움직인다
      gsap.to('[data-frame]', {
        '--inset': '0px', '--round': '0px', ease: 'none', scrollTrigger: { trigger: root.current, start: 0, end: 260, scrub: true },
      });
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 0, end: 'bottom top', scrub: 0.4 } })
        .to('[data-name]', { yPercent: 45, scale: 0.94 }, 0)
        .to('[data-card]', { y: -70, rotation: window.innerWidth > 960 ? 4 : 1.5 }, 0);
    });
  }, root);

  return (
    <Wrap ref={root} aria-labelledby="hero-title" data-testid="hero">
      <Frame data-frame>
        <Inner>
          <Name lang="en" data-name aria-label={SHOP_EN} role="img">
            {[...SHOP_EN].map((ch, i) => <Letter key={i} style={{ animationDelay: `${i * 35}ms` }}>{ch === ' ' ? ' ' : ch}</Letter>)}
          </Name>
          <div>
            <Heading id="hero-title">오늘 주연은<br />커피입니다</Heading>
            <Desc>매일 아침 볶은 원두로 내린 아메리카노가 {won(MENU.find((m) => m.id === 'americano').price)}. 10컷 모으면 한 잔은 저희가 쏩니다.</Desc>
            <Actions>
              <Button as="a" href="#join">단골 등록하기</Button>
              <Button as="a" href="#menu" $variant="ghost">메뉴 보기</Button>
            </Actions>
          </div>
          <CardSide data-card>
            <StampCard stamps={stamps} pressed={pressed} />
            <Try>
              <p aria-live="polite" data-testid="try-text">
                {full ? '오케이 컷! 무료 음료 쿠폰이 나왔어요' : `${STAMP_GOAL - stamps}컷만 더 찍으면 무료 한 잔`}
              </p>
              <Button type="button" $variant="stamp" onClick={press}>{full ? '처음부터 다시' : '한 컷 찍어 보기'}</Button>
            </Try>
          </CardSide>
        </Inner>
      </Frame>
    </Wrap>
  );
}

const Wrap = styled.section`background: var(--black); overflow-x: clip;`;
const Frame = styled.div`
  display: grid; align-items: center;
  min-height: min(calc(100svh - var(--header-h)), 860px);
  padding: 48px 0 56px; background: var(--yellow);
  --inset: 16px; --round: 32px;
  @media ${MOTION} { clip-path: inset(var(--inset) round var(--round)); }
  ${mobile} {
    --inset: 8px;
    padding: 36px 0 44px;
  }
`;
const Inner = styled(Container)`
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 480px); gap: 40px 48px; align-items: center;
  ${tablet} { grid-template-columns: minmax(0, 1fr); gap: 28px; }
`;
// 첫 화면에서 가장 큰 글자라 투명도는 건드리지 않는다(숨겼다 보이면 첫 표시 시간이 늦어진다)
const rise = keyframes`from { transform: translateY(38%) rotate(7deg); }`;
const Name = styled.p`
  grid-column: 1 / -1; white-space: nowrap; transform-origin: 0 0;
  font-family: var(--font-logo); font-size: min(12rem, (100vw - 40px) / 5.85); line-height: 1.02; letter-spacing: -0.02em;
  color: var(--red); text-shadow: 0.03em 0.03em 0 var(--black);
`;
const Letter = styled.span`
  display: inline-block; transform-origin: 0 100%;
  @media ${MOTION} { animation: ${rise} 700ms var(--ease-out) backwards; }
`;
const Heading = styled.h1`font-family: var(--font-display); font-weight: 400; font-size: clamp(2.25rem, 4.6vw, 3.5rem); line-height: 1.12;`;
const Desc = styled.p`margin-top: 12px; font-size: 1.125rem; font-weight: 500; max-width: 24em;`;
const Actions = styled.div`display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px;`;
const CardSide = styled.div`${tablet} { max-width: 560px; }`;
const Try = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 16px; font-weight: 700;
  ${mobile} { flex-direction: column; align-items: stretch; gap: 12px; text-align: center; }
`;
