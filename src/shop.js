// 매장 운영 규칙. 화면·저장소와 떨어진 순수 함수라, 서버를 붙일 때 규칙을 그대로 옮기거나 비교할 수 있다.
// 상태: { regulars: 단골[], log: 적립·쿠폰 이력[], messages: 알림 기록[] } (이력·기록은 최신이 앞)
import { SHOP, STAMP_GOAL } from './data.js';

export const EMPTY = { regulars: [], log: [], messages: [] };

const stampId = () => crypto.randomUUID();
const patch = (list, id, next) => list.map((r) => (r.id === id ? { ...r, ...next } : r));
const byId = (state, id) => state.regulars.find((r) => r.id === id);

// 이력에는 바로 전 숫자를 같이 남겨, 되돌릴 때 쿠폰 전환까지 원래대로 돌린다.
const entry = (r, type, at) => ({ id: stampId(), at: at.toISOString(), regularId: r.id, type, before: { stamps: r.stamps, coupons: r.coupons } });

// 안내(적립·쿠폰)는 카카오 알림톡, 광고(이벤트)는 수신 동의자에게만 보낸다.
const info = (r, body, at, logId) => ({ id: stampId(), at: at.toISOString(), kind: 'info', to: [r.id], body, logId });

export function join(state, { name, phone, marketing, stamps = 1, coupons = 0 }, at = new Date()) {
  const r = { id: stampId(), name, phone, marketing, marketingAt: marketing ? at.toISOString() : null, stamps, coupons, joinedAt: at.toISOString() };
  return {
    ...state,
    regulars: [...state.regulars, r],
    messages: [info(r, `${name}님, ${SHOP} 단골이 되셨어요. 스탬프 ${stamps}/${STAMP_GOAL}`, at), ...state.messages],
  };
}

export function addStamp(state, id, at = new Date()) {
  const r = byId(state, id);
  if (!r) return state;
  const log = entry(r, 'stamp', at);
  const full = r.stamps + 1 >= STAMP_GOAL;
  const next = full ? { stamps: 0, coupons: r.coupons + 1 } : { stamps: r.stamps + 1 };
  return {
    regulars: patch(state.regulars, id, next),
    log: [log, ...state.log],
    messages: full ? [info(r, `${r.name}님, 스탬프 ${STAMP_GOAL}개를 모아 무료 음료 쿠폰 1장이 나왔어요.`, at, log.id), ...state.messages] : state.messages,
  };
}

export function spendCoupon(state, id, at = new Date()) {
  const r = byId(state, id);
  if (!r || r.coupons === 0) return state;
  return { ...state, regulars: patch(state.regulars, id, { coupons: r.coupons - 1 }), log: [entry(r, 'coupon', at), ...state.log] };
}

// 그 단골의 가장 최근 동작만 되돌린다. 중간 것을 되돌리면 뒤에 한 동작까지 사라지기 때문.
// 실제 발송을 붙이면 되돌릴 수 있는 시간이 지난 뒤에 보내야 한다. 지금은 기록에서 지운다.
export function undo(state, logId) {
  const target = state.log.find((l) => l.id === logId);
  if (!target || state.log.find((l) => l.regularId === target.regularId).id !== logId) return state;
  return {
    regulars: patch(state.regulars, target.regularId, target.before),
    log: state.log.filter((l) => l.id !== logId),
    messages: state.messages.filter((m) => m.logId !== logId),
  };
}

// 탈퇴·삭제: 그 사람의 이력과 알림도 함께 지운다.
export function remove(state, id) {
  return {
    regulars: state.regulars.filter((r) => r.id !== id),
    log: state.log.filter((l) => l.regularId !== id),
    messages: state.messages.map((m) => ({ ...m, to: m.to.filter((t) => t !== id) })).filter((m) => m.kind === 'ad' || m.to.length > 0),
  };
}

// 수신 거부 처리. 다시 동의하는 것은 손님이 해야 하므로 끄기만 한다.
export const stopAds = (state, id) => ({ ...state, regulars: patch(state.regulars, id, { marketing: false, marketingAt: null }) });

export const search = (regulars, query) => {
  const q = query.trim();
  if (!q) return regulars;
  const digits = q.replace(/\D/g, '');
  return regulars.filter((r) => r.name.includes(q) || (digits.length > 0 && r.phone.replace(/\D/g, '').endsWith(digits)));
};

export const adTargets = (state) => state.regulars.filter((r) => r.marketing);

// 밤 9시부터 아침 8시까지는 따로 동의받지 않은 광고를 보낼 수 없다 (정보통신망법 제50조).
export const isAdTime = (at) => at.getHours() >= 8 && at.getHours() < 21;

// 광고에는 (광고) 표시, 보내는 곳, 수신 거부 방법이 꼭 들어가야 한다.
export const adText = (body) => `(광고) ${SHOP}\n${body.trim()}\n\n수신 거부: 매장에 말씀하시면 바로 처리해 드려요`;

export function sendEvent(state, { body, withCoupon }, at = new Date()) {
  const targets = adTargets(state);
  if (!body.trim() || targets.length === 0 || !isAdTime(at)) return state;
  const ids = new Set(targets.map((r) => r.id));
  return {
    regulars: withCoupon ? state.regulars.map((r) => (ids.has(r.id) ? { ...r, coupons: r.coupons + 1 } : r)) : state.regulars,
    log: withCoupon ? [...targets.map((r) => entry(r, 'gift', at)), ...state.log] : state.log,
    messages: [{ id: stampId(), at: at.toISOString(), kind: 'ad', to: [...ids], body: adText(body), withCoupon }, ...state.messages],
  };
}
