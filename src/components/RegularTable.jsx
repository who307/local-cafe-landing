import { useState } from 'react';
import styled from 'styled-components';
import { STAMP_GOAL } from '../data.js';
import { addStamp, remove, search, spendCoupon, stopAds } from '../shop.js';
import { maskPhone } from '../storage.js';
import { mobile, tiny } from '../styles/media.js';
import { Button, Input, None, SrOnly, srOnly } from '../styles/ui.js';

export default function RegularTable({ shop, act }) {
  const [query, setQuery] = useState('');
  const found = search(shop.regulars, query);

  const stamp = (r) => act(addStamp(shop, r.id),
    r.stamps + 1 >= STAMP_GOAL ? `${r.name}님 쿠폰 1장이 나왔어요.` : `${r.name}님 스탬프를 찍었어요.`, { regularId: r.id });

  return (
    <>
      <Search>
        <label htmlFor="search">번호 뒷자리나 이름으로 찾기</label>
        <Input id="search" name="search" type="search" autoComplete="off" placeholder="예: 5678" value={query} onChange={(e) => setQuery(e.target.value)} />
      </Search>
      <SrOnly as="p" aria-live="polite">{query.trim() ? `${found.length}명 찾음` : ''}</SrOnly>
      {found.length === 0 ? (
        <None>맞는 단골이 없어요. 번호 뒷자리를 다시 확인해 주세요.</None>
      ) : (
        <TableWrap data-testid="table-wrap">
          <Table>
            <thead>
              <tr>
                <th scope="col">이름</th>
                <th scope="col">번호</th>
                <th scope="col">스탬프</th>
                <th scope="col">쿠폰</th>
                <th scope="col">광고 알림</th>
                <th scope="col"><SrOnly>관리</SrOnly></th>
              </tr>
            </thead>
            <tbody>
              {found.map((r) => (
                <tr key={r.id} data-row={r.id}>
                  <th scope="row">{r.name}</th>
                  <td data-label="번호">{maskPhone(r.phone)}</td>
                  <td data-label="스탬프">
                    <progress max={STAMP_GOAL} value={r.stamps} aria-label={`${r.name} 스탬프`} /> {r.stamps}/{STAMP_GOAL}
                  </td>
                  <td data-label="쿠폰">{r.coupons}장</td>
                  <td data-label="광고 알림">{r.marketing ? (
                    <span>동의<TextButton type="button" aria-label={`${r.name} 광고 알림 동의 해제`}
                      onClick={() => act(stopAds(shop, r.id), `${r.name}님 광고 알림을 껐어요.`, { regularId: r.id, focus: true })}>해제</TextButton></span>
                  ) : '-'}</td>
                  <td data-actions>
                    <Button type="button" $small onClick={() => stamp(r)}>+ 스탬프</Button>
                    <Button type="button" $small $variant="ghost" disabled={r.coupons === 0}
                      onClick={() => act(spendCoupon(shop, r.id), `${r.name}님 쿠폰 1장을 썼어요.`, { regularId: r.id })}>쿠폰 사용</Button>
                    <Button type="button" $small $variant="quiet"
                      onClick={() => act(remove(shop, r.id), `${r.name}님을 삭제했어요.`, { regularId: r.id, focus: true })}>삭제</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}
    </>
  );
}

const Search = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin: 24px 0 16px;
  label { font-weight: 700; }
  ${Input} { flex: 0 1 280px; min-height: 48px; font-size: 1rem; }
  ${mobile} { ${Input} { flex-basis: 100%; } }
`;
const TextButton = styled.button`
  min-height: 32px; margin-left: 4px; padding: 0 4px; border: 0; background: none; cursor: pointer;
  font: inherit; font-size: 0.95rem; color: var(--muted); text-decoration: underline; text-underline-offset: 3px;
`;
const TableWrap = styled.div`
  position: relative; overflow-x: auto;
  ${mobile} { overflow: visible; }
`;
const Table = styled.table`
  width: 100%; border-collapse: collapse; white-space: nowrap;
  th, td { padding: 16px 12px; text-align: left; border-bottom: 1px solid var(--line); }
  td { font-variant-numeric: tabular-nums; }
  thead th { padding-block: 8px; font-size: 0.95rem; font-weight: 600; color: var(--muted); }
  tbody tr:last-child > * { border-bottom: 0; }
  th[scope='row'] { min-width: 5em; font-size: 1.125rem; font-weight: 800; white-space: normal; overflow-wrap: anywhere; }
  td[data-actions] { text-align: right; }
  ${Button} + ${Button} { margin-left: 8px; }
  progress {
    appearance: none; width: 120px; height: 12px; margin-right: 8px; border: 0; border-radius: 999px;
    overflow: hidden; background: var(--yellow-soft); vertical-align: middle;
  }
  progress::-webkit-progress-bar { background: var(--yellow-soft); }
  progress::-webkit-progress-value { background: var(--red); border-radius: 999px; }
  progress::-moz-progress-bar { background: var(--red); border-radius: 999px; }

  /* 좁은 화면: 표를 카드형으로 (가로 스크롤 없이 계산대에서 바로 적립) */
  ${mobile} {
    white-space: normal;
    &, tbody, tr, th, td { display: block; }
    thead { ${srOnly} }
    tbody { display: grid; gap: 16px; }
    tbody tr { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; padding: 16px; border: 2px solid var(--line); border-radius: var(--r-lg); }
    th, td { padding: 0; border: 0; }
    td[data-label] { display: flex; align-items: center; gap: 8px; }
    td[data-label]::before { content: attr(data-label); margin-right: auto; color: var(--muted); font-size: 0.95rem; }
    td[data-label='번호']::before { content: none; }
    td[data-label='번호'] { justify-content: flex-end; white-space: nowrap; }
    td[data-label='스탬프'], td[data-actions] { grid-column: 1 / -1; }
    th[scope='row'] { min-width: 0; font-size: 1.375rem; line-height: 1.3; }
    td[data-actions] { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
    ${Button} + ${Button} { margin-left: 0; }
    ${Button}:first-child { grid-column: 1 / -1; min-height: 52px; }
  }
  ${tiny} { tbody tr { column-gap: 12px; } }
`;
