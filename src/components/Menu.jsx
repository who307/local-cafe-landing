import { MENU } from '../data.js';

const won = (n) => `${n.toLocaleString('ko-KR')}원`;

export default function Menu() {
  return (
    <section id="menu" className="section" aria-labelledby="menu-title">
      <div className="container">
        <h2 id="menu-title" className="section__title">메뉴</h2>
        <p className="section__desc">모든 커피는 디카페인으로 바꿀 수 있어요 (+500원)</p>
        <ul className="menu-grid">
          {MENU.map((item) => (
            <li key={item.id} className="menu-card">
              <div className="menu-card__head">
                <h3>{item.name}</h3>
                {item.tag && <span className="badge">{item.tag}</span>}
              </div>
              <p>{item.desc}</p>
              <p className="menu-card__price">{won(item.price)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
