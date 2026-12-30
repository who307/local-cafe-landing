import { EMPTY } from './shop.js';

// 데모용: 단골 정보는 이 브라우저(localStorage)에만 저장된다. 서버로 보내지 않는다.
// 실제 매장에서 쓸 때는 loadShop·saveShop을 서버 API 호출로 바꾼다.
const KEY = 'cliff-booth-v1';

export function loadShop() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return EMPTY;
  }
}

export function saveShop(shop) {
  localStorage.setItem(KEY, JSON.stringify(shop));
}

export function maskPhone(phone) {
  return phone.replace(/^(\d{3})-?(\d{3,4})-?(\d{4})$/, '$1-****-$3');
}

export function normalizePhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}
