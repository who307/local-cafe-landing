import { STAMP_GOAL } from '../data.js';

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div>
          <p className="eyebrow">성수동 골목 안쪽, 아침 8시</p>
          <h1 id="hero-title">매일 볶은 원두로<br />동네의 아침을 엽니다</h1>
          <p className="hero__desc">
            단골로 등록하면 한 잔마다 스탬프 하나. {STAMP_GOAL}개를 모으면 아메리카노 한 잔을 드려요.
          </p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#join">단골 등록하기</a>
            <a className="btn btn--ghost" href="#menu">메뉴 보기</a>
          </div>
        </div>
        <div className="hero__card" aria-hidden="true">
          <p className="hero__card-title">단골 카드</p>
          <div className="stamps">
            {Array.from({ length: STAMP_GOAL }, (_, i) => (
              <span key={i} className={`stamp ${i < 7 ? 'stamp--on' : ''}`} />
            ))}
          </div>
          <p className="hero__card-foot">3개만 더 모으면 무료 한 잔</p>
        </div>
      </div>
    </section>
  );
}
