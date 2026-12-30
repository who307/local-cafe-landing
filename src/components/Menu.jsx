import { useRef } from 'react';
import styled from 'styled-components';
import { MENU, won } from '../data.js';
import { useReveal } from '../motion.js';
import { hover, mobile, reduced, tablet } from '../styles/media.js';
import { Container, Section, SectionHead, SectionTitle } from '../styles/ui.js';

// 대표·인기 메뉴는 큰 칸으로, 나머지는 가격표처럼 보여 준다.
export default function Menu() {
  const root = useRef(null);
  useReveal(root);

  return (
    <Wrap id="menu" ref={root} aria-labelledby="menu-title">
      <Container>
        <SectionHead>
          <SectionTitle id="menu-title" data-reveal>오늘의 캐스팅</SectionTitle>
          <p data-reveal>모든 커피는 디카페인으로 바꿀 수 있어요 (+500원)</p>
        </SectionHead>
        <Board>
          <Picks>
            {MENU.filter((m) => m.tag).map((item) => (
              <li key={item.id} data-reveal>
                <Pick>
                  <Tag>{item.tag}</Tag>
                  <h3>{item.name}</h3>
                  <PickPrice>{won(item.price)}</PickPrice>
                  <p><strong>{item.kind}</strong> {item.desc}</p>
                </Pick>
              </li>
            ))}
          </Picks>
          <List>
            {MENU.filter((m) => !m.tag).map((item) => (
              <li key={item.id} data-reveal>
                <h3>{item.name}</h3>
                <Price>{won(item.price)}</Price>
                <Desc>{item.desc}</Desc>
              </li>
            ))}
          </List>
        </Board>
      </Container>
    </Wrap>
  );
}

const Wrap = styled(Section)`
  background: var(--black); color: var(--paper);
  ${SectionTitle} { color: var(--yellow); }
`;
const Board = styled.div`
  display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 48px; margin-top: 48px;
  ${tablet} { grid-template-columns: minmax(0, 1fr); }
  ${mobile} { gap: 40px; margin-top: 28px; }
`;
const Pick = styled.div`
  display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 4px 24px;
  padding: 24px; border-radius: var(--r-lg); background: var(--yellow); color: var(--ink);
  transition: transform 220ms var(--ease-out);
  h3 { font-family: var(--font-display); font-weight: 400; font-size: clamp(1.75rem, 3.6vw, 2.75rem); line-height: 1.1; }
  ${hover} { &:hover { transform: translateY(-6px); } }
  ${reduced} { transition: none; &:hover { transform: none; } }
  ${mobile} { padding: 20px; }
`;
const Picks = styled.ul`
  display: grid; gap: 16px;
  li + li ${Pick} { background: var(--teal); color: var(--paper); }
`;
const Tag = styled.span`
  grid-column: 1 / -1; justify-self: start; margin-bottom: 24px; padding: 4px 12px; border-radius: 999px;
  background: var(--black); color: var(--paper); font-size: 0.875rem; font-weight: 700;
  ${mobile} { margin-bottom: 12px; }
`;
const PickPrice = styled.p`font-family: var(--font-display); font-size: clamp(1.75rem, 3.6vw, 2.75rem); line-height: 1.1;`;
const List = styled.ul`
  display: grid; align-content: space-between; gap: 24px;
  li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 16px; align-items: baseline; }
  h3 { font-family: var(--font-display); font-weight: 400; font-size: 1.75rem; line-height: 1.2; }
`;
const Price = styled.p`font-family: var(--font-display); font-size: 1.75rem; line-height: 1.2; color: var(--yellow);`;
const Desc = styled.p`grid-column: 1 / -1; color: var(--muted-dark);`;
