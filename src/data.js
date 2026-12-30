export const SHOP = '클리프 부스';
export const SHOP_EN = 'Cliff Booth';
export const STAMP_GOAL = 10;

export const won = (n) => `${n.toLocaleString('ko-KR')}원`;

// 대표·인기 메뉴(tag)만 영화 속 가상 인물 이름을 쓰고, 무슨 음료인지 kind로 함께 보여 준다.
export const MENU = [
  { id: 'americano', name: '클리프 부스', kind: '아메리카노', price: 1800, desc: '매일 아침 볶은 원두, 산미 적은 고소한 맛', tag: '대표' },
  { id: 'einspanner', name: '릭 달튼', kind: '아인슈페너', price: 3500, desc: '진한 커피 위에 매장에서 올린 크림', tag: '인기' },
  { id: 'latte', name: '라떼', price: 2800, desc: '우유 온도를 60도로 맞춘 부드러운 맛' },
  { id: 'cold-brew', name: '콜드브루', price: 2500, desc: '찬물로 천천히 내려 깔끔한 맛' },
  { id: 'scone', name: '플레인 스콘', price: 2300, desc: '매장에서 굽는 담백한 스콘' },
  { id: 'tea', name: '유자 캐모마일', price: 2800, desc: '커피가 부담스러운 날을 위한 차' },
];

export const HOURS = [
  { label: '평일', time: '08:00 – 21:00' },
  { label: '주말', time: '10:00 – 20:00' },
  { label: '휴무', time: '매월 첫째 월요일' },
];

// 사장님 화면을 바로 둘러볼 수 있게 넣는 가상 단골
export const SAMPLE_REGULARS = [
  { name: '김민지', phone: '010-0000-1201', marketing: true, stamps: 9, coupons: 0 },
  { name: '이서준', phone: '010-0000-3407', marketing: false, stamps: 5, coupons: 1 },
  { name: '박하늘', phone: '010-0000-5512', marketing: true, stamps: 7, coupons: 0 },
  { name: '최도윤', phone: '010-0000-1202', marketing: true, stamps: 2, coupons: 2 },
];

// 첫 화면 다음, 스크롤하면 에스프레소가 채워지는 장면. id는 MENU와 같다.
// 가상 매장이라 원두 배합과 점수(5점 만점)는 예시 값이다. \u00a0는 이름과 비율이 줄바꿈으로 갈라지지 않게 한다.
export const BREWS = [
  { id: 'americano', title: '산미는 낮게, 고소함은 진하게', beans: '브라질\u00a060%, 콜롬비아\u00a040%', roast: '중강배전', acidity: 1, body: 3 },
  { id: 'einspanner', title: '묵직한 커피 위에 두꺼운 크림', beans: '콜롬비아\u00a070%, 과테말라\u00a030%', roast: '강배전', acidity: 2, body: 5 },
];
