import { useEffect, useState } from 'react';
import { loadRegulars, saveRegulars } from './storage.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Menu from './components/Menu.jsx';
import JoinForm from './components/JoinForm.jsx';
import OwnerPanel from './components/OwnerPanel.jsx';
import Visit from './components/Visit.jsx';

export default function App() {
  const [regulars, setRegulars] = useState(loadRegulars);
  const [view, setView] = useState('guest'); // 'guest' | 'owner'

  useEffect(() => {
    saveRegulars(regulars);
  }, [regulars]);

  // 화면을 바꾸면 이전 화면의 스크롤 위치가 남아 새 화면 제목이 헤더에 가려진다 → 맨 위로
  const changeView = (next) => {
    setView(next);
    window.scrollTo(0, 0);
  };

  const addRegular = (regular) => setRegulars((prev) => [...prev, regular]);
  const updateRegular = (id, patch) =>
    setRegulars((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const removeRegular = (id) => setRegulars((prev) => prev.filter((r) => r.id !== id));
  const restoreRegular = (regular, index) =>
    setRegulars((prev) => [...prev.slice(0, index), regular, ...prev.slice(index)]);

  return (
    <>
      <a className="skip-link" href="#main">본문 바로가기</a>
      <Header view={view} onChangeView={changeView} />
      <main id="main">
        {view === 'guest' ? (
          <>
            <Hero />
            <Menu />
            <JoinForm regulars={regulars} onJoin={addRegular} />
            <Visit />
          </>
        ) : (
          <OwnerPanel regulars={regulars} onUpdate={updateRegular} onRemove={removeRegular} onRestore={restoreRegular} />
        )}
      </main>
      <footer className="footer">
        <p>골목온도 커피는 포트폴리오용으로 만든 <strong>가상 매장</strong>입니다. 실제 매장·서비스와 관계없습니다.</p>
        <p>입력한 정보는 이 브라우저에만 저장되며 서버로 전송되지 않습니다.</p>
      </footer>
    </>
  );
}
