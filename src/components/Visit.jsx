import { HOURS } from '../data.js';

export default function Visit() {
  return (
    <section id="visit" className="section" aria-labelledby="visit-title">
      <div className="container visit">
        <div>
          <h2 id="visit-title" className="section__title">오시는 길</h2>
          <address className="visit__addr">
            서울 성동구 성수동 골목 안쪽 (가상 주소)<br />
            성수역에서 걸어서 7분
          </address>
        </div>
        <div>
          <h3 className="visit__sub">영업시간</h3>
          <dl className="hours">
            {HOURS.map((h) => (
              <div key={h.label}><dt>{h.label}</dt><dd>{h.time}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
