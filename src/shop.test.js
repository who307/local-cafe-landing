import { describe, expect, it } from 'vitest';
import { STAMP_GOAL } from './data.js';
import { EMPTY, addStamp, adText, isAdTime, join, remove, search, sendEvent, spendCoupon, stopAds, undo } from './shop.js';

const NOON = new Date(2027, 0, 4, 12);
const NIGHT = new Date(2027, 0, 4, 22);
const make = (...people) => people.reduce((s, p) => join(s, { marketing: false, phone: '010-0000-0000', ...p }, NOON), EMPTY);
const first = (s) => s.regulars[0];
const counts = (r) => ({ stamps: r.stamps, coupons: r.coupons });

describe('적립과 쿠폰', () => {
  it('가입하면 스탬프 1개로 시작하고 안내 알림을 남긴다', () => {
    const s = make({ name: '김단골' });
    expect(counts(first(s))).toEqual({ stamps: 1, coupons: 0 });
    expect(s.messages[0]).toMatchObject({ kind: 'info', to: [first(s).id] });
  });

  it('목표 바로 전까지는 쿠폰으로 바꾸지 않는다', () => {
    const s = make({ name: '김', stamps: STAMP_GOAL - 2 });
    expect(counts(first(addStamp(s, first(s).id)))).toEqual({ stamps: STAMP_GOAL - 1, coupons: 0 });
  });

  it('목표 개수를 채우면 스탬프 0개, 쿠폰 1장 추가', () => {
    const s = make({ name: '김', stamps: STAMP_GOAL - 1, coupons: 1 });
    const after = addStamp(s, first(s).id);
    expect(counts(first(after))).toEqual({ stamps: 0, coupons: 2 });
    expect(after.messages[0].body).toContain('쿠폰 1장');
  });

  it('쿠폰이 0장이면 사용해도 바뀌지 않는다', () => {
    const s = make({ name: '김' });
    expect(spendCoupon(s, first(s).id)).toBe(s);
  });

  it('다른 단골의 숫자는 건드리지 않는다', () => {
    const s = make({ name: '김' }, { name: '이' });
    expect(addStamp(s, first(s).id).regulars[1]).toBe(s.regulars[1]);
  });
});

describe('되돌리기', () => {
  it('쿠폰으로 바뀐 적립도 스탬프 9개로 돌아가고 쿠폰 알림도 지운다', () => {
    const s = make({ name: '김', stamps: STAMP_GOAL - 1 });
    const after = addStamp(s, first(s).id);
    expect(undo(after, after.log[0].id)).toEqual(s);
  });

  it('잘못 쓴 쿠폰을 돌려준다', () => {
    const s = make({ name: '김', coupons: 1 });
    const after = spendCoupon(s, first(s).id);
    expect(undo(after, after.log[0].id)).toEqual(s);
  });

  it('그 단골의 최근 동작이 아니면 되돌리지 않는다', () => {
    let s = make({ name: '김' });
    s = addStamp(addStamp(s, first(s).id), first(s).id);
    expect(undo(s, s.log[1].id)).toBe(s);
  });

  it('다른 단골이 뒤에 적립해도 되돌릴 수 있다', () => {
    let s = make({ name: '김' }, { name: '이' });
    s = addStamp(s, s.regulars[0].id);
    const id = s.log[0].id;
    s = undo(addStamp(s, s.regulars[1].id), id);
    expect(s.regulars.map((r) => r.stamps)).toEqual([1, 2]);
  });
});

describe('삭제와 검색', () => {
  it('삭제하면 이력과 안내 알림도 남지 않는다', () => {
    const s = make({ name: '김' });
    expect(remove(addStamp(s, first(s).id), first(s).id)).toEqual(EMPTY);
  });

  it('번호 뒷자리로 찾고, 같은 뒷자리는 모두 보여 준다', () => {
    const { regulars } = make({ name: '김', phone: '010-1111-5678' }, { name: '이', phone: '010-2222-5678' }, { name: '박', phone: '010-5678-0000' });
    expect(search(regulars, '5678').map((r) => r.name)).toEqual(['김', '이']);
  });

  it('이름으로도 찾고, 비어 있으면 전체', () => {
    const { regulars } = make({ name: '김민지' }, { name: '이서준' });
    expect(search(regulars, '민지')).toHaveLength(1);
    expect(search(regulars, ' ')).toHaveLength(2);
  });
});

describe('이벤트 알림', () => {
  const s = make({ name: '동의', marketing: true }, { name: '미동의' });

  it('수신에 동의한 단골에게만 보내고 쿠폰도 그 사람만 받는다', () => {
    const after = sendEvent(s, { body: '신메뉴', withCoupon: true }, NOON);
    expect(after.messages[0].to).toEqual([s.regulars[0].id]);
    expect(after.regulars.map((r) => r.coupons)).toEqual([1, 0]);
  });

  it('수신 거부를 처리하면 받는 사람에서 빠진다', () => {
    const off = stopAds(s, s.regulars[0].id);
    expect(off.regulars[0]).toMatchObject({ marketing: false, marketingAt: null });
    expect(sendEvent(off, { body: '신메뉴' }, NOON)).toBe(off);
  });

  it('밤에는 보내지 않는다', () => {
    expect(sendEvent(s, { body: '신메뉴' }, NIGHT)).toBe(s);
  });

  it('내용이 없거나 받을 사람이 없으면 보내지 않는다', () => {
    expect(sendEvent(s, { body: '  ' }, NOON)).toBe(s);
    const none = make({ name: '미동의' });
    expect(sendEvent(none, { body: '신메뉴' }, NOON)).toBe(none);
  });

  it.each([[7, false], [8, true], [20, true], [21, false]])('%i시 발송 가능: %s', (hour, ok) => {
    expect(isAdTime(new Date(2027, 0, 4, hour, 59))).toBe(ok);
  });

  it('(광고) 표시와 수신 거부 방법을 붙인다', () => {
    expect(adText('신메뉴')).toMatch(/^\(광고\) 클리프 부스\n신메뉴\n\n수신 거부/);
  });
});
