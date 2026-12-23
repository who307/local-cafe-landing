export default function Header({ view, onChangeView }) {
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
              <li><a href="#menu">메뉴</a></li>
              <li><a href="#join">단골 등록</a></li>
              <li><a href="#visit">오시는 길</a></li>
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
