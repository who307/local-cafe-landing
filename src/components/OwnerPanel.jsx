import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { SAMPLE_REGULARS } from '../data.js';
import { join } from '../shop.js';
import { mobile, reduced } from '../styles/media.js';
import { Button, Container, SectionHead, SectionTitle } from '../styles/ui.js';
import EventForm from './EventForm.jsx';
import Records from './Records.jsx';
import RegularTable from './RegularTable.jsx';

const TABS = [
  { id: 'regulars', label: '단골' },
  { id: 'event', label: '이벤트 알림' },
  { id: 'records', label: '기록' },
];

export default function OwnerPanel({ shop, setShop, onGoGuest }) {
  const [tab, setTab] = useState('regulars');
  // 마지막 동작 1건의 바로 전 상태. 확인 창 대신 되돌리기를 준다. 다른 동작을 하면 새 것으로 바뀐다.
  const [notice, setNotice] = useState(null); // { text, prev?, regularId?, focus? }
  const undoRef = useRef(null);
  const focusRow = useRef(null);

  useEffect(() => {
    if (notice?.focus) undoRef.current?.focus(); // 누른 버튼(삭제·해제)이 사라지므로 되돌리기로 포커스
  }, [notice]);

  useEffect(() => {
    if (!focusRow.current) return;
    document.querySelector(`[data-row="${focusRow.current}"] [data-actions] button`)?.focus();
    focusRow.current = null;
  }, [shop]);

  const act = (next, text, options = {}) => {
    if (next === shop) return;
    setNotice({ text, prev: shop, ...options });
    setShop(next);
  };
  const undoLast = () => {
    focusRow.current = notice.regularId;
    setShop(notice.prev);
    setNotice(null);
  };

  const { regulars } = shop;

  return (
    <Wrap aria-labelledby="owner-title">
      <Container>
        <Head>
          <SectionTitle as="h1" id="owner-title">단골 관리</SectionTitle>
          <p>사장님용 데모 화면입니다. 알림은 실제로 보내지 않습니다.</p>
        </Head>

        <Summary data-testid="summary">
          <div><dt>단골</dt><dd>{regulars.length}명</dd></div>
          <div><dt>광고 알림 동의</dt><dd>{regulars.filter((r) => r.marketing).length}명</dd></div>
          <div><dt>사용 전 쿠폰</dt><dd>{regulars.reduce((sum, r) => sum + r.coupons, 0)}장</dd></div>
        </Summary>

        {regulars.length === 0 ? (
          <Empty data-testid="empty">
            <p>아직 등록한 단골이 없어요.</p>
            <EmptyActions>
              <Button type="button"
                onClick={() => { setNotice(null); setShop(SAMPLE_REGULARS.reduce((s, person) => join(s, person), shop)); }}>샘플 단골 넣어 보기</Button>
              <Button type="button" $variant="ghost" onClick={onGoGuest}>손님 화면으로 가기</Button>
            </EmptyActions>
          </Empty>
        ) : (
          <>
            <Tabs role="group" aria-label="관리 화면">
              {TABS.map((t) => (
                <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
              ))}
            </Tabs>
            {tab === 'regulars' && <RegularTable shop={shop} act={act} />}
            {tab === 'event' && <EventForm shop={shop} onSent={(next, text) => { setShop(next); setNotice({ text }); }} />}
            {tab === 'records' && <Records shop={shop} act={act} />}
          </>
        )}

        <ToastRegion role="status">
          {notice && (
            <Toast data-testid="toast">
              <span>{notice.text}</span>
              {notice.prev && <Undo type="button" ref={undoRef} onClick={undoLast}>되돌리기</Undo>}
              <Close type="button" onClick={() => setNotice(null)} aria-label="알림 닫기">×</Close>
            </Toast>
          )}
        </ToastRegion>
      </Container>
    </Wrap>
  );
}

// 계산대에서 하루에도 수십 번 쓰는 화면이라 등장 연출을 넣지 않는다. 누름 반응과 되돌리기 알림만 움직인다.
const Wrap = styled.section`
  padding: 40px 0 120px; min-height: 70vh;
  ${mobile} { padding-top: 24px; }
`;
const Head = styled(SectionHead)`
  gap: 8px 32px;
  ${SectionTitle} { font-size: clamp(2.25rem, 5vw, 3rem); }
  p { color: var(--muted); }
`;
const Summary = styled.dl`
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 24px 0; padding: 20px 0; border-radius: var(--r-lg); background: var(--yellow);
  div { padding: 0 24px; }
  dt { font-weight: 600; }
  dd { margin-top: 4px; font-family: var(--font-display); font-size: 2.5rem; line-height: 1.1; }
  ${mobile} {
    margin: 20px 0; padding: 16px 0;
    div { display: flex; flex-direction: column; justify-content: space-between; padding: 0 12px; }
    dt { font-size: 0.9rem; line-height: 1.35; }
    dd { font-size: 1.75rem; }
  }
`;
const Empty = styled.div`
  display: grid; justify-items: center; gap: 20px; padding: 56px 24px; text-align: center; border: 2px dashed var(--line); border-radius: var(--r-lg);
`;
const EmptyActions = styled.div`display: flex; flex-wrap: wrap; justify-content: center; gap: 12px;`;
const Tabs = styled.div`
  display: flex; gap: 4px; border-bottom: 2px solid var(--ink);
  button {
    min-height: 48px; padding: 0 20px; border: 0; border-radius: var(--r-md) var(--r-md) 0 0; background: none;
    font: inherit; font-weight: 700; color: var(--muted); cursor: pointer;
    ${mobile} { flex: 1; padding: 0 8px; }
  }
  button[aria-pressed='true'] { background: var(--black); color: var(--yellow); }
`;
const ToastRegion = styled.div`
  position: fixed; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 20; width: min(440px, 100% - 32px);
`;
const Toast = styled.div`
  --focus: var(--ink);
  display: flex; align-items: center; gap: 8px; padding: 8px 8px 8px 20px; border-radius: var(--r-lg);
  background: var(--yellow); color: var(--ink); font-weight: 600; box-shadow: 0 0 0 2px var(--ink);
  transition: transform 220ms var(--ease-out), opacity 220ms var(--ease-out);
  @starting-style { transform: translateY(100%); opacity: 0; }
  ${reduced} { transition: none; }
  span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  button { min-height: 44px; border: 0; border-radius: 999px; font: inherit; cursor: pointer; }
`;
const Undo = styled.button`&& { padding: 0 16px; background: var(--black); color: var(--paper); font-weight: 800; }`;
const Close = styled.button`&& { min-width: 44px; background: transparent; color: var(--ink); font-size: 1.5rem; line-height: 1; }`;
