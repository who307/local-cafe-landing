import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { normalizePhone } from '../storage.js';
import { STAMP_GOAL } from '../data.js';
import { useMotion, useReveal } from '../motion.js';
import { MOTION, mobile } from '../styles/media.js';
import { Button, CheckField, Container, ErrorText, Field, Hint, Input, Section, SectionTitle, TwoColumns } from '../styles/ui.js';
import StampCard from './StampCard.jsx';

const PHONE_RE = /^010-\d{4}-\d{4}$/;

export default function JoinForm({ regulars, onJoin }) {
  const [form, setForm] = useState({ name: '', phone: '', privacy: false, marketing: false });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const doneRef = useRef(null);
  const nameRef = useRef(null);
  const afterReset = useRef(false);
  const root = useRef(null);

  useReveal(root);
  // 둥근 판이 올라오며 화면 끝까지 넓어진다
  useMotion(({ gsap }) => {
    gsap.matchMedia().add(MOTION, () => {
      gsap.to('[data-panel]', {
        '--inset': '0%', '--round': '0px', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'top 25%', scrub: true },
      });
    });
  }, root);

  // 등록 완료 화면으로 바뀌면 폼이 사라져 포커스가 body로 빠지므로 완료 메시지로 옮긴다.
  // "다른 분 등록하기"로 돌아오면 이름 칸으로 옮긴다.
  useEffect(() => {
    if (done) doneRef.current?.focus();
    else if (afterReset.current) nameRef.current?.focus();
  }, [done]);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: key === 'phone' ? normalizePhone(value) : value }));
    setErrors((prev) => ({ ...prev, [key]: undefined })); // 고치기 시작하면 그 칸의 오류를 지운다
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = '이름을 입력해 주세요.';
    if (!PHONE_RE.test(form.phone)) next.phone = '010-0000-0000 형식으로 입력해 주세요.';
    else if (regulars.some((r) => r.phone === form.phone)) next.phone = '이미 등록된 번호예요. 매장에서 번호를 말씀해 주세요.';
    if (!form.privacy) next.privacy = '개인정보 수집·이용에 동의해야 등록할 수 있어요.';
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const regular = {
      name: form.name.trim(),
      phone: form.phone,
      marketing: form.marketing,
      stamps: 1, // 가입 축하 스탬프
    };
    onJoin(regular);
    setDone(regular);
    setForm({ name: '', phone: '', privacy: false, marketing: false });
  };

  return (
    <Wrap id="join" ref={root} aria-labelledby="join-title">
      <Panel data-panel>
      <Container><TwoColumns>
        <div>
          <SectionTitle id="join-title" data-reveal>우리 단골 할래요?</SectionTitle>
          <Desc data-reveal>
            첫 컷은 저희가 찍어 드려요. {STAMP_GOAL}컷을 모으면 무료 음료 쿠폰으로 바뀝니다.
          </Desc>
          <Benefits>
            <li data-reveal>한 잔에 스탬프 1개</li>
            <li data-reveal>스탬프 {STAMP_GOAL}개에 무료 음료 1잔</li>
            <li data-reveal>이벤트 쿠폰은 알림에 동의한 분께</li>
          </Benefits>
        </div>

        {done ? (
          <Done role="status" tabIndex={-1} ref={doneRef}>
            <DoneTitle>{done.name}님, 이제 우리 단골이에요!</DoneTitle>
            <StampCard stamps={done.stamps} pressed={done.stamps} />
            <p>스탬프 1개가 적립됐어요. 다음 방문 때 번호를 말씀해 주세요.</p>
            <Button type="button" $variant="ghost" onClick={() => { afterReset.current = true; setDone(null); }}>다른 분 등록하기</Button>
          </Done>
        ) : (
          <Form data-reveal onSubmit={handleSubmit} noValidate>
            <Field>
              <label htmlFor="name">이름</label>
              <Input id="name" name="name" ref={nameRef} value={form.name} onChange={set('name')} autoComplete="name"
                aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-err' : undefined} />
              {errors.name && <ErrorText id="name-err">{errors.name}</ErrorText>}
            </Field>
            <Field>
              <label htmlFor="phone">휴대폰 번호</label>
              <Input id="phone" name="phone" type="tel" inputMode="numeric" placeholder="010-0000-0000"
                value={form.phone} onChange={set('phone')} autoComplete="tel"
                aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'phone-err' : undefined} />
              {errors.phone && <ErrorText id="phone-err">{errors.phone}</ErrorText>}
            </Field>
            <CheckField>
              <input id="privacy" name="privacy" type="checkbox" checked={form.privacy} onChange={set('privacy')}
                aria-invalid={!!errors.privacy} aria-describedby="privacy-desc" />
              <label htmlFor="privacy">[필수] 개인정보 수집·이용 동의</label>
              <Hint id="privacy-desc">이름·휴대폰 번호를 스탬프·쿠폰 관리와 적립 안내에만 씁니다. 매장에 말씀하시면 바로 지웁니다.</Hint>
              {errors.privacy && <ErrorText>{errors.privacy}</ErrorText>}
            </CheckField>
            <CheckField>
              <input id="marketing" name="marketing" type="checkbox" checked={form.marketing} onChange={set('marketing')} />
              <label htmlFor="marketing">[선택] 신메뉴·이벤트 광고 알림 받기 (카카오톡·문자)</label>
            </CheckField>
            <Button type="submit" $block>등록하고 스탬프 받기</Button>
          </Form>
        )}
      </TwoColumns></Container>
      </Panel>
    </Wrap>
  );
}

const Wrap = styled.section`background: var(--black);`;
const Panel = styled(Section).attrs({ as: 'div' })`
  background: var(--teal); color: var(--paper);
  --inset: 7%; --round: 48px;
  @media ${MOTION} { clip-path: inset(0 var(--inset) round var(--round)); }
  ${SectionTitle} { color: var(--yellow); }
`;
const Desc = styled.p`margin-top: 16px; font-size: 1.125rem; max-width: 26em;`;
const Benefits = styled.ul`
  margin-top: 32px; display: grid; gap: 16px;
  li { display: grid; grid-template-columns: 36px 1fr; align-items: center; gap: 12px; font-size: 1.125rem; font-weight: 700; }
  li::before {
    content: '컷'; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; rotate: -8deg;
    background: var(--yellow); color: var(--black); font-family: var(--font-display); font-weight: 400;
  }
`;
const Form = styled.form`
  display: grid; gap: 20px; padding: 32px; border-radius: var(--r-lg); background: var(--paper); color: var(--ink);
  ${mobile} { padding: 24px 20px; }
`;
const Done = styled(Form).attrs({ as: 'div' })`
  justify-items: start; scroll-margin-top: 16px;
  &:focus { outline: 3px solid var(--yellow); outline-offset: 2px; }
`;
const DoneTitle = styled.p`font-family: var(--font-display); font-size: 1.75rem; line-height: 1.25; overflow-wrap: anywhere;`;
