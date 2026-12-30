// VERIFY.md 체크리스트 2~6번 자동 점검. 사용: npm run preview 후 node scripts/check.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] ?? 'http://localhost:4173/';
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
// 스크롤로 나타나는 것들이 다 보이게 끝까지 내려갔다 온다
const scrollThrough = async (page) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(80); }
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(600);
};
const toOwner = (page) => page.getByRole('button', { name: '사장님' }).click();
const toGuest = (page) => page.getByRole('button', { name: '손님' }).click();

// 2. 화면 깨짐: 가로 넘침 + 스크린샷
for (const w of [1280, 768, 375]) {
  const { ctx, page } = await freshPage(w);
  const overflow = async () => page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const wide = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > vw + 1 && !el.closest('[data-testid=table-wrap]'))
      .map((el) => el.className || el.tagName).slice(0, 5);
    return { scroll: document.documentElement.scrollWidth > vw, wide };
  });
  const g = await overflow();
  if (w === 375) log('2', '375px 상단 메뉴 3개가 보임', (await page.locator('nav a:visible').count()) === 3);
  await scrollThrough(page);
  await page.screenshot({ path: `${OUT}/guest-${w}.png`, fullPage: true });
  // 사장님 화면은 단골 1명 넣고 확인
  await page.fill('#name', '김단골'); await page.fill('#phone', '01012345678'); await page.check('#privacy');
  await page.getByRole('button', { name: '등록하고 스탬프 받기' }).click();
  await toOwner(page);
  const titleVisible = await page.evaluate(() => {
    const h = document.getElementById('owner-title').getBoundingClientRect();
    return h.top >= document.querySelector('header').getBoundingClientRect().bottom;
  });
  log('2', `${w}px 사장님 화면 전환 시 제목이 헤더에 가려지지 않음`, titleVisible);
  const tableScroll = await page.evaluate(() => { const t = document.querySelector('[data-testid=table-wrap]'); return t.scrollWidth > t.clientWidth + 1; });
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
  const errs = await page.getByTestId('field-error').allTextContents();
  log('3', '빈 값 제출 → 오류 3개(이름·번호·필수동의)', errs.length === 3, errs.join(' | '));
  const focusedAfterError = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  log('3', '오류 후 첫 오류 칸으로 포커스 이동', focusedAfterError === 'name', `포커스: ${focusedAfterError}`);

  await page.fill('#phone', '010-12');
  log('3', '고치기 시작한 칸의 오류만 사라짐', (await page.getByTestId('field-error').count()) === 2 && (await page.locator('#phone-err').count()) === 0);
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
  const sumCoupon = await page.locator('[data-testid=summary] div', { hasText: '사용 전 쿠폰' }).textContent();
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
  const toast = await page.getByTestId('toast').textContent().catch(() => '');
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
  const state = () => page.evaluate(() => [...document.querySelectorAll('nav a')].map((a) => `${a.textContent}:${a.getAttribute('aria-current') ? 'ON' : '-'}:${getComputedStyle(a).fontWeight}`).join(' | '));
  const widths = () => page.evaluate(() => [...document.querySelectorAll('nav a')].map((a) => Math.round(a.getBoundingClientRect().width)).join(','));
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

// 8. 첫 화면 단골 카드 체험
{
  const { ctx, page } = await freshPage(1280);
  const text = () => page.getByTestId('try-text').textContent();
  const seals = () => page.locator('[data-testid=hero] [data-seal]').count();
  log('8', '처음에는 스탬프 7개', (await seals()) === 7 && (await text()).includes('3컷만 더'), await text());
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '한 컷 찍어 보기' }).click();
  log('8', '3번 찍으면 10개 → 쿠폰 안내', (await seals()) === 10 && (await text()).includes('쿠폰'), await text());
  await page.getByRole('button', { name: '처음부터 다시' }).click();
  await toOwner(page);
  log('8', '체험은 단골 목록에 저장되지 않음', await page.getByTestId('empty').isVisible());
  await page.getByRole('button', { name: '손님 화면으로 가기' }).click();
  log('8', '빈 목록에서 손님 화면으로 이동', (await seals()) === 7);
  await ctx.close();
}

// 9. 사장님 운영: 검색, 잘못 누른 적립 되돌리기, 수신 거부, 이벤트 알림, 기록
{
  const { ctx, page } = await freshPage(1280);
  await page.clock.setFixedTime(new Date(2027, 0, 4, 14)); // 광고는 낮에만 보낼 수 있어 시간을 고정
  await toOwner(page);
  await page.getByRole('button', { name: '샘플 단골 넣어 보기' }).click();
  const rows = page.locator('tbody tr');
  const minji = page.locator('tbody tr', { hasText: '김민지' });
  await page.fill('#search', '3407');
  log('9', '번호 뒷자리 검색 → 1명', (await rows.count()) === 1 && (await rows.textContent()).includes('이서준'));
  await page.fill('#search', '9999');
  log('9', '없는 번호 → 안내 문구', await page.getByTestId('none').isVisible());
  await page.fill('#search', '');

  const before = await minji.textContent();
  await minji.getByRole('button', { name: '+ 스탬프' }).click();
  const issued = await minji.textContent();
  await page.getByRole('button', { name: '되돌리기' }).click();
  log('9', '쿠폰으로 바뀐 적립도 되돌리면 그대로 복구', issued.includes('1장') && (await minji.textContent()) === before, `${issued.slice(0, 24)} → ${before.slice(0, 24)}`);

  await page.getByRole('button', { name: '최도윤 광고 알림 동의 해제' }).click();
  await page.getByRole('button', { name: '이벤트 알림' }).click();
  await page.fill('#event-body', '새 원두를 준비했어요');
  await page.check('#event-coupon');
  const bubble = await page.getByTestId('bubble').textContent();
  log('9', '광고 미리보기에 (광고) 표시와 수신 거부 안내', bubble.startsWith('(광고) 클리프 부스') && bubble.includes('수신 거부'));
  await page.clock.setFixedTime(new Date(2027, 0, 4, 22));
  await page.getByRole('button', { name: /보내기$/ }).click();
  log('9', '밤 10시에는 광고 발송 막음', (await page.locator('#event-err').textContent()).includes('밤 9시'));
  await page.clock.setFixedTime(new Date(2027, 0, 4, 14));
  await page.getByRole('button', { name: '동의한 2명에게 보내기' }).click();
  await page.getByRole('button', { name: '기록', exact: true }).click();
  const sent = await page.locator('[data-testid=records] section').last().locator('li').first().textContent();
  log('9', '수신 거부한 사람을 뺀 2명에게 기록', sent.includes('이벤트, 2명') && (await page.getByText('이벤트 쿠폰 받음').count()) === 2, sent.slice(0, 12));
  await ctx.close();
}

// 10. 스크롤 연출: 장면 전환, 숨은 채 남는 글자 없음, 움직임 줄이기
{
  const { ctx, page } = await freshPage(1280);
  const seen = () => page.evaluate(() => { // 고정 화면 왼쪽 가운데에 실제로 보이는 장면
    const el = document.elementFromPoint(200, innerHeight / 2);
    return el?.closest('[data-brew]')?.dataset.brew ?? null;
  });
  const times = [], coffee = [];
  // 처음에 채워질 커피가 수면 아래 숨어 있다가(양수) 다 올라왔는지(0)
  const rise = () => page.evaluate(() => [...document.querySelectorAll('[data-shot], [data-cream]')].map((g) => Math.round(g.transform.baseVal.consolidate()?.matrix.f ?? 0)));
  const cream = [];
  for (const p of [0, 0.45, 0.99]) {
    await page.evaluate((v) => { const s = document.querySelector('[data-testid=brew]'); window.scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * v); }, p);
    await page.waitForTimeout(1200);
    times.push(await seen()); coffee.push(await rise()); cream.push(await page.evaluate(() => getComputedStyle(document.querySelector('[data-cream]')).opacity));
    await page.screenshot({ path: `${OUT}/brew-${times.length}.png` });
  }
  log('10', '스크롤하면 아메리카노 → 아인슈페너 장면 전환', times.join() === 'americano,einspanner,einspanner', times.join(' → '));
  log('10', '에스프레소가 아메리카노 → 아인슈페너 순서로 채워짐', coffee[0][0] > 60 && coffee[1][0] === 0 && coffee[1][1] > 60 && coffee[1][2] > 60 && coffee[2][1] === 0 && coffee[2][2] === 0, JSON.stringify(coffee));
  await page.getByRole('navigation').getByRole('link', { name: '메뉴' }).click();
  await page.waitForTimeout(1800);
  const blank = await page.evaluate(() => [...document.querySelectorAll('#menu [data-reveal]')].filter((e) => e.getBoundingClientRect().top < innerHeight * 0.9 && getComputedStyle(e).opacity !== '1').map((e) => e.textContent.slice(0, 8)));
  log('10', '메뉴로 바로 이동해도 화면 안에 빈칸 없음', blank.length === 0, blank.join());
  // 둥근 틀: 네 변이 똑같이 넓어지는지 (한쪽만 남는 문제가 있었다)
  const clip = async (name, y) => { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(900); return page.evaluate((n) => getComputedStyle(document.querySelector(`[data-${n}]`)).clipPath, name); };
  const joinTop = await page.evaluate(() => { window.scrollTo(0, 0); return document.getElementById('join').getBoundingClientRect().top + window.scrollY; });
  const clips = [await clip('frame', 0), await clip('frame', 130), await clip('frame', 400), await clip('panel', joinTop - 100)];
  log('10', '둥근 틀이 네 변 똑같이 넓어져 화면을 채움', clips[0] === 'inset(16px round 32px)' && /^inset\([\d.]+px round [\d.]+px\)$/.test(clips[1]) && /^inset\(0px( round 0px)?\)$/.test(clips[2]) && !/[1-9]/.test(clips[3]), clips.join(' → '));
  log('10', '크림은 붓기 전에 보이지 않다가 마지막에 올라감', cream.join() === '0,0,1', cream.join(' → '));
  await scrollThrough(page);
  const allShown = await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every((e) => getComputedStyle(e).opacity === '1'), null, { timeout: 5000 }).then(() => true, () => false);
  log('10', '끝까지 내리면 숨은 채 남는 내용 없음', allShown);
  await ctx.close();

  const calm = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const still = await calm.newPage();
  await still.goto(URL);
  const r = await still.evaluate(() => ({
    hidden: [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity !== '1').length,
    takes: [...document.querySelectorAll('[data-brew]')].map((e) => Math.round(e.getBoundingClientRect().top)),
    clipped: [...document.querySelectorAll('[data-brew]')].filter((e) => getComputedStyle(e).clipPath !== 'none').length,
  }));
  log('10', '움직임 줄이기: 처음부터 모두 보이고 장면은 차례로 쌓임', r.hidden === 0 && r.clipped === 0 && r.takes[0] < r.takes[1], JSON.stringify(r));
  await calm.close();
}

log('-', '콘솔 오류 없음', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
await browser.close();
const fail = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - fail}/${results.length} 통과`);
if (fail > 0) process.exitCode = 1; // 하나라도 실패하면 GitHub Actions도 실패로 표시
