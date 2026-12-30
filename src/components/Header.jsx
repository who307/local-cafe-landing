import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { SHOP_EN } from '../data.js';
import { hover, mobile, tiny } from '../styles/media.js';
import { Container } from '../styles/ui.js';

const NAV = [
  { id: 'menu', label: '메뉴' },
  { id: 'join', label: '단골 등록' },
  { id: 'visit', label: '오시는 길' },
];

// 지금 화면에 보이는 섹션을 찾아 상단 메뉴에 표시한다 (원페이지라 경로 대신 섹션 기준)
function useActiveSection(enabled) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!enabled) return;
    const pick = () => {
      const headerH = document.querySelector('header')?.offsetHeight ?? 0;
      const line = headerH + window.innerHeight * 0.3; // 화면 위쪽 30% 지점을 지난 마지막 섹션
      let current = null;
      for (const { id } of NAV) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // 맨 아래까지 내리면 마지막 섹션이 기준선에 못 닿아도 마지막으로
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = NAV.at(-1).id;
      setActive(current);
    };
    pick();
    window.addEventListener('scroll', pick, { passive: true });
    window.addEventListener('resize', pick);
    return () => {
      window.removeEventListener('scroll', pick);
      window.removeEventListener('resize', pick);
    };
  }, [enabled]);

  return active;
}

export default function Header({ view, onChangeView }) {
  const active = useActiveSection(view === 'guest');

  return (
    <Bar>
      <Inner>
        <Logo href="#main" aria-label={`${SHOP_EN} 홈`}>{SHOP_EN}</Logo>
        {view === 'guest' && (
          <nav aria-label="주요 메뉴">
            <Nav>
              {NAV.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} data-label={label} aria-current={active === id ? 'location' : undefined}>
                    {label}
                  </a>
                </li>
              ))}
            </Nav>
          </nav>
        )}
        <Toggle role="group" aria-label="화면 전환">
          <button type="button" aria-pressed={view === 'guest'} onClick={() => onChangeView('guest')}>손님</button>
          <button type="button" aria-pressed={view === 'owner'} onClick={() => onChangeView('owner')}>사장님</button>
        </Toggle>
      </Inner>
    </Bar>
  );
}

const Bar = styled.header`
  --focus: var(--yellow);
  position: sticky; top: 0; z-index: 5; background: var(--black); color: var(--paper);
  /* 좁은 화면: 메뉴를 숨기지 않고 둘째 줄로 내린다 */
  ${mobile} {
    nav { order: 3; width: 100%; }
    &:not(:has(nav)) { --header-h: 64px; }
  }
`;
const Inner = styled(Container)`
  display: flex; align-items: center; gap: 32px; height: var(--header-h);
  ${mobile} { flex-wrap: wrap; gap: 0 16px; align-content: center; }
`;
const Logo = styled.a`
  font-family: var(--font-logo); font-size: 1.5rem; line-height: 1; text-decoration: none; color: var(--yellow);
  ${tiny} { font-size: 1.25rem; }
`;
const Nav = styled.ul`
  display: flex; gap: 8px;
  ${mobile} { justify-content: space-between; margin-inline: -12px; }
  a {
    display: inline-flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 44px; padding: 0 12px; border-radius: var(--r-md);
    text-decoration: none; color: var(--muted-dark); font-weight: 500;
    ${hover} { &:hover { color: var(--paper); } }
  }
  /* 굵기가 바뀌어도 글자 폭만큼 메뉴가 밀리지 않게 굵은 글자 폭을 미리 잡아 둔다 */
  a::after { content: attr(data-label); height: 0; visibility: hidden; overflow: hidden; font-weight: 800; }
  a[aria-current='location'] { color: var(--yellow); font-weight: 800; }
`;
const Toggle = styled.div`
  margin-left: auto; display: flex; padding: 4px; border-radius: 999px; background: var(--black-soft);
  button {
    min-height: 36px; padding: 0 16px; border: 0; border-radius: 999px; background: none;
    font: inherit; font-size: 0.95rem; font-weight: 600; cursor: pointer; color: var(--muted-dark);
    ${tiny} { padding: 0 12px; }
  }
  button[aria-pressed='true'] { background: var(--yellow); color: var(--ink); }
`;
