import { useEffect, useState } from 'react';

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
      const headerH = document.querySelector('.header')?.offsetHeight ?? 0;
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
    <header className="header">
      <div className="container header__inner">
        <a className="logo" href="#main" aria-label="골목온도 커피 홈">
          <span className="logo__mark" aria-hidden="true" />
          골목온도
        </a>
        {view === 'guest' && (
          <nav aria-label="주요 메뉴">
            <ul className="nav">
              {NAV.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} data-label={label} aria-current={active === id ? 'location' : undefined}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="view-toggle" role="group" aria-label="화면 전환">
          <button type="button" aria-pressed={view === 'guest'} onClick={() => onChangeView('guest')}>손님</button>
          <button type="button" aria-pressed={view === 'owner'} onClick={() => onChangeView('owner')}>사장님</button>
        </div>
      </div>
    </header>
  );
}
