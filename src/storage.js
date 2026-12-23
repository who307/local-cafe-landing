// 데모용: 단골 정보는 이 브라우저(localStorage)에만 저장된다. 서버로 보내지 않는다.
const KEY = 'golmok-regulars';

export function loadRegulars() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

export function saveRegulars(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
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
