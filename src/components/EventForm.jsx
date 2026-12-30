import { useState } from 'react';
import styled from 'styled-components';
import { adTargets, adText, isAdTime, sendEvent } from '../shop.js';
import { Button, CheckField, ErrorText, Field, None, Textarea, TwoColumns } from '../styles/ui.js';

export default function EventForm({ shop, onSent }) {
  const [body, setBody] = useState('');
  const [withCoupon, setWithCoupon] = useState(false);
  const [error, setError] = useState('');
  const targets = adTargets(shop);

  const submit = (e) => {
    e.preventDefault();
    const now = new Date();
    if (!body.trim()) {
      setError('보낼 내용을 입력해 주세요.');
      document.getElementById('event-body').focus();
      return;
    }
    if (!isAdTime(now)) {
      setError('밤 9시부터 아침 8시까지는 광고 알림을 보낼 수 없어요. 아침 8시 이후에 보내 주세요.');
      return;
    }
    onSent(sendEvent(shop, { body, withCoupon }, now), `${targets.length}명에게 보낸 것으로 기록했어요.`);
    setBody('');
    setWithCoupon(false);
  };

  if (targets.length === 0) return <None>광고 알림에 동의한 단골이 아직 없어요. 동의한 분에게만 이벤트를 보낼 수 있습니다.</None>;

  return (
    <Layout as="form" onSubmit={submit} noValidate>
      <Write>
        <Field>
          <label htmlFor="event-body">이벤트 내용</label>
          <Textarea id="event-body" name="event-body" rows="5" maxLength="300" value={body} placeholder="예: 이번 주말, 새 원두로 내린 드립을 준비했어요."
            onChange={(e) => { setBody(e.target.value); setError(''); }}
            aria-invalid={!!error} aria-describedby={error ? 'event-err' : undefined} />
        </Field>
        <CheckField>
          <input id="event-coupon" name="event-coupon" type="checkbox" checked={withCoupon} onChange={(e) => setWithCoupon(e.target.checked)} />
          <label htmlFor="event-coupon">무료 음료 쿠폰 1장 함께 주기</label>
        </CheckField>
        {error && <ErrorText id="event-err" role="alert">{error}</ErrorText>}
        <Button type="submit" $variant="stamp">동의한 {targets.length}명에게 보내기</Button>
      </Write>
      <Preview>
        <h2>받는 분 화면</h2>
        <Bubble data-testid="bubble">{adText(body || '여기에 이벤트 내용이 들어갑니다.')}</Bubble>
      </Preview>
    </Layout>
  );
}

const Layout = styled(TwoColumns)`margin-top: 24px;`;
const Write = styled.div`display: grid; gap: 16px; justify-items: start;`;
const Preview = styled.div`
  padding: 24px; border-radius: var(--r-lg); background: var(--yellow-soft);
  h2 { font-size: 1.125rem; font-weight: 800; }
`;
const Bubble = styled.p`
  margin-top: 12px; padding: 16px; border-radius: var(--r-md); background: var(--paper); white-space: pre-line; overflow-wrap: anywhere;
`;
