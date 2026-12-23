// VERIFY.md 체크리스트 2~6번 자동 점검. 사용: npm run preview 후 node scripts/check.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] ?? 'http://localhost:4180/';
const OUT = '.lh/shots';
mkdirSync(OUT, { recursive: true });
const results = [];
const log = (id, name, ok, detail = '') => { results.push({ id, name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} [${id}] ${name}${detail ? ' — ' + detail : ''}`); };

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const consoleErrors = [];

async function freshPage(width, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  await page.goto(URL);
  return { ctx, page };
}
const toOwner = (page) => page.getByRole('button', { name: '사장님' }).click();
const toGuest = (page) => page.getByRole('button', { name: '손님' }).click();

// 2. 화면 깨짐: 가로 넘침 + 스크린샷
for (const w of [1280, 768, 375]) {
  const { ctx, page } = await freshPage(w);
  const overflow = async () => page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const wide = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > vw + 1 && !el.closest('.table-wrap'))
      .map((el) => el.className || el.tagName).slice(0, 5);
    return { scroll: document.documentElement.scrollWidth > vw, wide };
  });
  const g = await overflow();
  await page.screenshot({ path: `${OUT}/guest-${w}.png`, fullPage: true });
  // 사장님 화면은 단골 1명 넣고 확인
  await page.fill('#name', '김단골'); await page.fill('#phone', '01012345678'); await page.check('#privacy');
  await page.getByRole('button', { name: '등록하고 스탬프 받기' }).click();
  await toOwner(page);
  const titleVisible = await page.evaluate(() => {
    const h = document.getElementById('owner-title').getBoundingClientRect();
    return h.top >= document.querySelector('.header').getBoundingClientRect().bottom;
  });
  log('2', `${w}px 사장님 화면 전환 시 제목이 헤더에 가려지지 않음`, titleVisible);
  const tableScroll = await page.evaluate(() => { const t = document.querySelector('.table-wrap'); return t.scrollWidth > t.clientWidth + 1; });
  if (w === 375) log('2', '375px 사장님 표가 카드형(가로 스크롤 없음)', !tableScroll);
  const o = await overflow();
  await page.screenshot({ path: `${OUT}/owner-${w}.png`, fullPage: true });
  log('2', `${w}px 가로 넘침 없음 (손님/사장님)`, !g.scroll && !o.scroll, [g.wide.join(','), o.wide.join(',')].filter(Boolean).join(' / '));
  await ctx.close();
}

// 3. 등록 흐름
{
  const { ctx, page } = await freshPage(1280);
  const submit = () => page.getByRole('button', { name: '등록하고 스탬프 받기' }).click();
  await submit();
  const errs = await page.locator('.field__error').allTextContents();
  log('3', '빈 값 제출 → 오류 3개(이름·번호·필수동의)', errs.length === 3, errs.join(' | '));
  const focusedAfterError = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  log('3', '오류 후 첫 오류 칸으로 포커스 이동', focusedAfterError === 'name', `포커스: ${focusedAfterError}`);

  await page.fill('#phone', '010-12');
  log('3', '번호 자동 하이픈', (await page.inputValue('#phone')) === '010-12');
  await page.fill('#name', '이손님'); await page.fill('#phone', '01099998888'); await page.check('#privacy');
  log('3', '번호 자동 하이픈 (11자리)', (await page.inputValue('#phone')) === '010-9999-8888', await page.inputValue('#phone'));
  await submit();
  const done = await page.getByRole('status').textContent().catch(() => '');
  log('3', '정상 등록 → 환영 메시지', done.includes('이손님님'), done.trim().slice(0, 40));

  await page.getByRole('button', { name: '다른 분 등록하기' }).click();
  log('3', '"다른 분 등록하기" 후 이름 칸에 포커스', (await page.evaluate(() => document.activeElement?.id)) === 'name');
  await page.fill('#name', '중복'); await page.fill('#phone', '010-9999-8888'); await page.check('#privacy');
  await submit();
  const dup = await page.locator('#phone-err').textContent().catch(() => '');
  log('3', '같은 번호 재등록 차단', dup.includes('이미 등록'), dup);

  // 4. 스탬프 → 쿠폰
  await toOwner(page);
  const row = page.locator('tbody tr', { hasText: '이손님' });
  log('4', '번호 가림 표시', (await row.textContent()).includes('010-****-8888'));
  const startStamps = await row.locator('progress').getAttribute('value');
  for (let i = 0; i < 9; i++) await row.getByRole('button', { name: '+ 스탬프' }).click();
  const txt = await row.textContent();
  log('4', '가입 1개 + 9번 적립 = 10개 → 쿠폰 1장, 스탬프 0', txt.includes('0/10') && txt.includes('1장'), `시작 ${startStamps}, 결과: ${txt.replace(/\s+/g, ' ')}`);
  const sumCoupon = await page.locator('.summary div', { hasText: '사용 전 쿠폰' }).textContent();
  log('4', '요약 카드 쿠폰 수 반영', sumCoupon.includes('1장'), sumCoupon);
  await row.getByRole('button', { name: '쿠폰 사용' }).click();
  log('4', '쿠폰 사용 → 0장, 버튼 비활성', (await row.textContent()).includes('0장') && await row.getByRole('button', { name: '쿠폰 사용' }).isDisabled());

  // 5. 새로고침 유지
  await row.getByRole('button', { name: '+ 스탬프' }).click();
  await page.reload();
  await toOwner(page);
  const after = await page.locator('tbody tr', { hasText: '이손님' }).textContent().catch(() => '');
  log('5', '새로고침 후 단골·스탬프 유지', after.includes('1/10'), after.replace(/\s+/g, ' '));

  // 삭제 → 되돌리기
  const target = () => page.locator('tbody tr', { hasText: '이손님' });
  const before = await target().textContent();
  await target().getByRole('button', { name: '삭제' }).click();
  log('4', '삭제 → 목록에서 빠짐', (await target().count()) === 0);
  const toast = await page.locator('.toast').textContent().catch(() => '');
  const focusUndo = await page.evaluate(() => document.activeElement?.textContent);
  log('4', '삭제 알림 + 되돌리기 버튼에 포커스', toast.includes('이손님님을 삭제') && focusUndo === '되돌리기', `포커스: ${focusUndo}`);
  await page.getByRole('button', { name: '되돌리기' }).click();
  log('4', '되돌리기 → 스탬프·쿠폰까지 그대로 복구', (await target().count()) === 1 && (await target().textContent()) === before);
  log('4', '되돌린 뒤 포커스가 복구된 행으로', await page.evaluate(() => !!document.activeElement?.closest('tr')?.textContent.includes('이손님')));
  await page.reload(); await toOwner(page);
  log('5', '되돌린 단골이 새로고침 후에도 유지', (await target().count()) === 1);
  await ctx.close();
}

// 6. 키보드만으로 등록
{
  const { ctx, page } = await freshPage(1280);
  const focusInfo = () => page.evaluate(() => {
    const el = document.activeElement; const cs = getComputedStyle(el);
    return { id: el.id, text: (el.textContent || '').trim().slice(0, 15), tag: el.tagName, outline: cs.outlineStyle !== 'none' && cs.outlineWidth !== '0px' };
  });
  const order = []; let noOutline = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    const f = await focusInfo();
    order.push(f.id || f.text || f.tag);
    if (!f.outline) noOutline.push(f.id || f.text);
    if (f.id === 'name') break;
  }
  log('6', '첫 Tab = 본문 바로가기', order[0] === '본문 바로가기', order.join(' → '));
  log('6', 'Tab으로 이름 칸 도달', order.at(-1) === 'name', `${order.length}번`);
  log('6', '포커스 표시(outline) 보임', noOutline.length === 0, noOutline.join(', '));
  await page.keyboard.type('키보드');
  await page.keyboard.press('Tab'); await page.keyboard.type('01011112222');
  await page.keyboard.press('Tab'); await page.keyboard.press('Space');
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  const done = await page.getByRole('status').textContent().catch(() => '');
  log('6', 'Tab·Space·Enter만으로 등록 완료', done.includes('키보드님'), done.trim().slice(0, 30));
  const afterFocus = await focusInfo();
  log('6', '등록 후 포커스가 사라지지 않음', afterFocus.tag !== 'BODY', `포커스: ${afterFocus.tag} ${afterFocus.text}`);
  await ctx.close();
}

// 7. 상단 메뉴 현재 위치 굵게 + 폰트
{
  const { ctx, page } = await freshPage(1280, 800);
  await page.evaluate(() => document.fonts.ready);
  const fontOk = await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Pretendard Page') && f.status === 'loaded'));
  log('7', 'Pretendard 페이지 서브셋 로드', fontOk);
  const fontReqs = [];
  page.on('requestfinished', (r) => r.resourceType() === 'font' && fontReqs.push(r.url().split('/').pop()));
  // 페이지 서브셋에 없는 글자 → 다이내믹 서브셋 조각만 추가로 받아야 함
  await page.fill('#name', '뷁햏');
  await page.waitForTimeout(800);
  const fallback = await page.evaluate(() => document.fonts.check('16px "Pretendard Variable"', '뷁'));
  log('7', '페이지에 없는 글자(뷁햏) 입력 → Pretendard 조각 추가 로드', fallback && fontReqs.some((u) => u.startsWith('PretendardVariable.subset')), fontReqs.join(', '));
  await page.fill('#name', '');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(200);
  const state = () => page.evaluate(() => [...document.querySelectorAll('.nav a')].map((a) => `${a.textContent}:${a.getAttribute('aria-current') ? 'ON' : '-'}:${getComputedStyle(a).fontWeight}`).join(' | '));
  const widths = () => page.evaluate(() => [...document.querySelectorAll('.nav a')].map((a) => Math.round(a.getBoundingClientRect().width)).join(','));
  log('7', '맨 위(히어로)에서는 굵은 메뉴 없음', !(await state()).includes('ON'), await state());
  const w0 = await widths();
  for (const [id, label] of [['menu', '메뉴'], ['join', '단골 등록'], ['visit', '오시는 길']]) {
    await page.getByRole('navigation').getByRole('link', { name: label }).click();
    await page.waitForTimeout(300);
    const st = await state();
    const onlyThis = st.split(' | ').filter((x) => x.includes(':ON:')).map((x) => x.split(':')[0]);
    log('7', `"${label}" 클릭 → 그 메뉴만 굵게(800)`, onlyThis.length === 1 && onlyThis[0] === label && st.includes(`${label}:ON:800`), st);
    const top = await page.evaluate((i) => document.getElementById(i).getBoundingClientRect().top, id);
    log('7', `"${label}" 섹션이 헤더에 가리지 않음`, top >= 60, `top ${Math.round(top)}px`);
  }
  log('7', '굵기가 바뀌어도 메뉴 폭 그대로', (await widths()) === w0, `${w0} → ${await widths()}`);
  await page.mouse.wheel(0, -100000); await page.waitForTimeout(300);
  log('7', '다시 맨 위로 올리면 굵게 해제', !(await state()).includes('ON'));
  await page.screenshot({ path: `${OUT}/nav-top.png`, clip: { x: 0, y: 0, width: 1280, height: 64 } });
  await page.getByRole('navigation').getByRole('link', { name: '단골 등록' }).click(); await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/nav-join.png`, clip: { x: 0, y: 0, width: 1280, height: 64 } });
  await ctx.close();
}

log('-', '콘솔 오류 없음', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
await browser.close();
const fail = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - fail}/${results.length} 통과`);
