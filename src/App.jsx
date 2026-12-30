import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { join } from './shop.js';
import { loadShop, saveShop } from './storage.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import BrewStory from './components/BrewStory.jsx';
import Menu from './components/Menu.jsx';
import JoinForm from './components/JoinForm.jsx';
import OwnerPanel from './components/OwnerPanel.jsx';
import Visit from './components/Visit.jsx';

export default function App() {
  const [shop, setShop] = useState(loadShop);
  const [view, setView] = useState('guest'); // 'guest' | 'owner'

  useEffect(() => {
    saveShop(shop);
  }, [shop]);

  // 화면을 바꾸면 이전 화면의 스크롤 위치가 남아 새 화면 제목이 헤더에 가려진다 → 맨 위로
  const changeView = (next) => {
    setView(next);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <SkipLink href="#main">본문 바로가기</SkipLink>
      <Header view={view} onChangeView={changeView} />
      <main id="main">
        {view === 'guest' ? (
          <>
            <Hero />
            <BrewStory />
            <Menu />
            <JoinForm regulars={shop.regulars} onJoin={(person) => setShop((s) => join(s, person))} />
            <Visit />
          </>
        ) : (
          <OwnerPanel shop={shop} setShop={setShop} onGoGuest={() => changeView('guest')} />
        )}
      </main>
      <Footer>
        <p>클리프 부스는 포트폴리오용으로 만든 <strong>가상 매장</strong>입니다. 실제 매장이나 영화·배급사와 관계없습니다.</p>
        <p>입력한 정보는 이 브라우저에만 저장되며 서버로 전송되지 않습니다.</p>
      </Footer>
    </>
  );
}

const SkipLink = styled.a`
  position: absolute; left: -999px; top: 8px; z-index: 10; padding: 8px 12px;
  background: var(--yellow); color: var(--ink); border-radius: var(--r-md);
  &:focus { left: 8px; }
`;
const Footer = styled.footer`
  padding: 40px 20px 48px; background: var(--black); color: var(--muted-dark); text-align: center; font-size: 0.95rem;
  strong { color: var(--paper); }
`;
