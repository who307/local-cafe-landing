import { STAMP_GOAL } from '../data.js';
import { maskPhone } from '../storage.js';

export default function OwnerPanel({ regulars, onUpdate, onRemove }) {
  const addStamp = (r) => {
    const stamps = r.stamps + 1;
    if (stamps >= STAMP_GOAL) onUpdate(r.id, { stamps: 0, coupons: r.coupons + 1 });
    else onUpdate(r.id, { stamps });
  };
  const useCoupon = (r) => onUpdate(r.id, { coupons: Math.max(0, r.coupons - 1) });

  const totalCoupons = regulars.reduce((sum, r) => sum + r.coupons, 0);
  const marketingCount = regulars.filter((r) => r.marketing).length;

  return (
    <section className="section" aria-labelledby="owner-title">
      <div className="container">
        <h2 id="owner-title" className="section__title">사장님 화면 · 단골 관리</h2>
        <p className="section__desc">데모용 화면입니다. 손님 화면에서 등록한 단골이 여기에 보입니다.</p>

        <dl className="summary">
          <div><dt>단골</dt><dd>{regulars.length}명</dd></div>
          <div><dt>문자 수신 동의</dt><dd>{marketingCount}명</dd></div>
          <div><dt>사용 전 쿠폰</dt><dd>{totalCoupons}장</dd></div>
        </dl>

        {regulars.length === 0 ? (
          <p className="empty">아직 등록한 단골이 없어요. 손님 화면에서 단골 등록을 해 보세요.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">이름</th>
                  <th scope="col">번호</th>
                  <th scope="col">스탬프</th>
                  <th scope="col">쿠폰</th>
                  <th scope="col">문자</th>
                  <th scope="col"><span className="sr-only">관리</span></th>
                </tr>
              </thead>
              <tbody>
                {regulars.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{maskPhone(r.phone)}</td>
                    <td>
                      <progress max={STAMP_GOAL} value={r.stamps} aria-label={`${r.name} 스탬프`} /> {r.stamps}/{STAMP_GOAL}
                    </td>
                    <td>{r.coupons}장</td>
                    <td>{r.marketing ? '동의' : '-'}</td>
                    <td className="table__actions">
                      <button type="button" className="btn btn--small" onClick={() => addStamp(r)}>+ 스탬프</button>
                      <button type="button" className="btn btn--small btn--ghost" onClick={() => useCoupon(r)} disabled={r.coupons === 0}>쿠폰 사용</button>
                      <button type="button" className="btn btn--small btn--danger" onClick={() => onRemove(r.id)}>삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
