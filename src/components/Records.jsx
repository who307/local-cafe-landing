import styled from 'styled-components';
import { undo } from '../shop.js';
import { Button, None, TwoColumns } from '../styles/ui.js';

const TYPE = { stamp: '스탬프 적립', coupon: '쿠폰 사용', gift: '이벤트 쿠폰 받음' };
const time = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function Records({ shop, act }) {
  const nameOf = (id) => shop.regulars.find((r) => r.id === id)?.name ?? '';
  // 되돌리기는 단골마다 가장 최근 동작에만 나온다
  const latest = new Set();
  const log = shop.log.map((l) => {
    const canUndo = !latest.has(l.regularId);
    latest.add(l.regularId);
    return { ...l, canUndo };
  });

  return (
    <Layout data-testid="records">
      <section aria-labelledby="log-title">
        <h2 id="log-title">적립·쿠폰</h2>
        {log.length === 0 ? <None>아직 적립하거나 쿠폰을 쓴 기록이 없어요.</None> : (
          <ul>
            {log.map((l) => (
              <li key={l.id}>
                <p><strong>{nameOf(l.regularId)}</strong> {TYPE[l.type]}<time dateTime={l.at}>{time.format(new Date(l.at))}</time></p>
                {l.canUndo && (
                  <Button type="button" $small $variant="ghost" aria-label={`${nameOf(l.regularId)} ${TYPE[l.type]} 되돌리기`}
                    onClick={() => act(undo(shop, l.id), `${nameOf(l.regularId)}님 기록을 되돌렸어요.`)}>되돌리기</Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="msg-title">
        <h2 id="msg-title">보낸 알림</h2>
        {shop.messages.length === 0 ? <None>아직 보낸 알림이 없어요.</None> : (
          <ul>
            {shop.messages.map((m) => (
              <li key={m.id}>
                <div>
                  <p><strong>{m.kind === 'ad' ? `이벤트, ${m.to.length}명` : `안내, ${nameOf(m.to[0])}`}</strong><time dateTime={m.at}>{time.format(new Date(m.at))}</time></p>
                  <Body>{m.body}</Body>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Layout>
  );
}

const Layout = styled(TwoColumns)`
  margin-top: 24px;
  h2 { font-size: 1.125rem; font-weight: 800; }
  li { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 64px; padding: 8px 0; border-bottom: 1px solid var(--line); }
  time { display: block; font-size: 0.9rem; color: var(--muted); }
`;
const Body = styled.p`margin-top: 4px; white-space: pre-line; overflow-wrap: anywhere;`;
