import { useRef } from 'react';
import styled from 'styled-components';
import { HOURS } from '../data.js';
import { useReveal } from '../motion.js';
import { mobile } from '../styles/media.js';
import { Container, Section, SectionHead, SectionTitle, SrOnly } from '../styles/ui.js';

export default function Visit() {
  const root = useRef(null);
  useReveal(root);

  return (
    <Wrap id="visit" ref={root} aria-labelledby="visit-title">
      <Container>
        <SectionHead>
          <SectionTitle id="visit-title" data-reveal>성수에서 만나요</SectionTitle>
          <Address data-reveal>
            서울 성동구 성수동 골목 안쪽 (가상 주소)<br />
            성수역에서 걸어서 7분
          </Address>
        </SectionHead>
        <SrOnly as="h3">영업시간</SrOnly>
        <Hours>
          {HOURS.map((h) => (
            <div key={h.label} data-reveal><dt>{h.label}</dt><dd>{h.time}</dd></div>
          ))}
        </Hours>
      </Container>
    </Wrap>
  );
}

const Wrap = styled(Section)`background: var(--yellow);`;
const Address = styled.address`font-size: 1.125rem; font-weight: 500;`;
// 영업시간이 이 화면에서 가장 크다
const Hours = styled.dl`
  display: grid; gap: 12px; margin-top: 40px;
  div { display: grid; grid-template-columns: 96px minmax(0, 1fr); align-items: baseline; gap: 24px; }
  dt { font-size: 1.25rem; font-weight: 800; }
  dd { font-family: var(--font-display); font-size: clamp(1.875rem, 8vw, 5.5rem); line-height: 1.05; }
  ${mobile} { div { grid-template-columns: 48px minmax(0, 1fr); gap: 16px; } }
`;
