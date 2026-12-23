import { useEffect, useRef, useState } from 'react';
import { normalizePhone } from '../storage.js';
import { STAMP_GOAL } from '../data.js';

const PHONE_RE = /^010-\d{4}-\d{4}$/;

export default function JoinForm({ regulars, onJoin }) {
  const [form, setForm] = useState({ name: '', phone: '', privacy: false, marketing: false });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const doneRef = useRef(null);
  const nameRef = useRef(null);
  const afterReset = useRef(false);

  // 등록 완료 화면으로 바뀌면 폼이 사라져 포커스가 body로 빠지므로 완료 메시지로 옮긴다.
  // "다른 분 등록하기"로 돌아오면 이름 칸으로 옮긴다.
  useEffect(() => {
    if (done) doneRef.current?.focus();
    else if (afterReset.current) nameRef.current?.focus();
  }, [done]);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: key === 'phone' ? normalizePhone(value) : value }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = '이름을 입력해 주세요.';
    if (!PHONE_RE.test(form.phone)) next.phone = '010-0000-0000 형식으로 입력해 주세요.';
    else if (regulars.some((r) => r.phone === form.phone)) next.phone = '이미 등록된 번호예요. 매장에서 번호를 말씀해 주세요.';
    if (!form.privacy) next.privacy = '개인정보 수집·이용에 동의해야 등록할 수 있어요.';
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const regular = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      phone: form.phone,
      marketing: form.marketing,
      stamps: 1, // 가입 축하 스탬프
      coupons: 0,
      joinedAt: new Date().toISOString(),
    };
    onJoin(regular);
    setDone(regular);
    setForm({ name: '', phone: '', privacy: false, marketing: false });
  };

  return (
    <section id="join" className="section section--tint" aria-labelledby="join-title">
      <div className="container join">
        <div>
          <h2 id="join-title" className="section__title">단골 등록</h2>
          <p className="section__desc">
            등록하면 축하 스탬프 1개를 바로 드려요. {STAMP_GOAL}개를 모으면 아메리카노 쿠폰으로 바뀝니다.
          </p>
          <ul className="benefits">
            <li>한 잔에 스탬프 1개</li>
            <li>스탬프 {STAMP_GOAL}개 = 아메리카노 1잔</li>
            <li>생일 달에 스콘 1개 (마케팅 수신 동의 시)</li>
          </ul>
        </div>

        {done ? (
          <div className="join__done" role="status" tabIndex={-1} ref={doneRef}>
            <p className="join__done-title">{done.name}님, 단골이 되신 걸 환영해요!</p>
            <p>스탬프 1개가 적립됐어요. 다음 방문 때 번호를 말씀해 주세요.</p>
            <button type="button" className="btn btn--ghost" onClick={() => { afterReset.current = true; setDone(null); }}>다른 분 등록하기</button>
          </div>
        ) : (
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="name">이름</label>
              <input id="name" ref={nameRef} value={form.name} onChange={set('name')} autoComplete="name"
                aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} />
              {errors.name && <p id="name-err" className="field__error">{errors.name}</p>}
            </div>
            <div className="field">
              <label htmlFor="phone">휴대폰 번호</label>
              <input id="phone" type="tel" inputMode="numeric" placeholder="010-0000-0000"
                value={form.phone} onChange={set('phone')} autoComplete="tel"
                aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phone-err' : undefined} />
              {errors.phone && <p id="phone-err" className="field__error">{errors.phone}</p>}
            </div>
            <div className="field field--check">
              <input id="privacy" type="checkbox" checked={form.privacy} onChange={set('privacy')}
                aria-invalid={!!errors.privacy} aria-describedby="privacy-desc" />
              <label htmlFor="privacy">[필수] 개인정보 수집·이용 동의</label>
              <p id="privacy-desc" className="field__hint">이름·휴대폰 번호를 스탬프 적립에만 쓰며, 탈퇴 시 바로 지웁니다.</p>
              {errors.privacy && <p className="field__error">{errors.privacy}</p>}
            </div>
            <div className="field field--check">
              <input id="marketing" type="checkbox" checked={form.marketing} onChange={set('marketing')} />
              <label htmlFor="marketing">[선택] 신메뉴·이벤트 문자 받기</label>
            </div>
            <button type="submit" className="btn btn--primary btn--block">등록하고 스탬프 받기</button>
          </form>
        )}
      </div>
    </section>
  );
}
