import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY } from './shop.js';
import { loadShop, maskPhone, normalizePhone, saveShop } from './storage.js';

describe('normalizePhone', () => {
  it.each([
    ['', ''],
    ['010', '010'],
    ['0101', '010-1'],
    ['0101234', '010-1234'],
    ['01012345', '010-1234-5'],
    ['01012345678', '010-1234-5678'],
    ['010-1234-5678', '010-1234-5678'],
    ['010 1234 5678', '010-1234-5678'],
    ['010abc1234', '010-1234'],
    ['010123456789', '010-1234-5678'], // 11자리를 넘는 숫자는 버린다
  ])('"%s" → "%s"', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });
});

describe('maskPhone', () => {
  it('가운데 번호를 가린다', () => {
    expect(maskPhone('010-1234-5678')).toBe('010-****-5678');
  });

  it('하이픈이 없어도 가린다', () => {
    expect(maskPhone('01012345678')).toBe('010-****-5678');
  });
});

describe('loadShop / saveShop', () => {
  let store;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('저장한 목록을 그대로 읽는다', () => {
    const shop = { ...EMPTY, regulars: [{ id: 'a', name: '김단골', stamps: 3, coupons: 1 }] };
    saveShop(shop);
    expect(loadShop()).toEqual(shop);
  });

  it('저장된 값이 없으면 빈 매장', () => {
    expect(loadShop()).toEqual(EMPTY);
  });

  it('저장된 값이 깨져 있어도 빈 매장으로 시작한다', () => {
    saveShop(EMPTY);
    store.set([...store.keys()][0], '{깨진 값');
    expect(loadShop()).toEqual(EMPTY);
  });
});
