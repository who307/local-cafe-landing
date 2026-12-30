import styled, { css } from 'styled-components';
import { hover, mobile, reduced, tablet } from './media.js';

// 여러 화면이 같이 쓰는 조각. 한 화면에서만 쓰는 것은 그 컴포넌트 파일 안에 둔다.
export const Container = styled.div`
  width: min(1120px, 100% - 40px);
  margin-inline: auto;
`;

export const srOnly = css`
  position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
`;
export const SrOnly = styled.span`${srOnly}`;

const variants = {
  primary: css`
    background: var(--black); color: var(--paper);
    ${hover} { &:hover { background: var(--black-soft); } }
  `,
  ghost: css`
    background: transparent; border-color: var(--ink); color: var(--ink);
    ${hover} { &:hover:not(:disabled) { background: var(--yellow-soft); } }
  `,
  stamp: css`
    background: var(--red); color: var(--paper);
    ${hover} { &:hover { background: var(--red-deep); } }
  `,
  quiet: css`
    background: transparent; color: var(--red); padding: 0 12px; font-weight: 600;
    ${hover} { &:hover { background: var(--yellow-soft); } }
  `,
};

export const Button = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  min-height: ${(p) => (p.$small ? 44 : 48)}px;
  padding: 0 ${(p) => (p.$small ? 16 : 24)}px;
  width: ${(p) => (p.$block ? '100%' : 'auto')};
  border: 2px solid transparent; border-radius: 999px;
  font: inherit; font-weight: 700; font-size: ${(p) => (p.$small ? '0.95rem' : '1rem')};
  text-decoration: none; white-space: nowrap; cursor: pointer;
  transition: transform 140ms var(--ease-out), background-color 140ms ease;
  &:active:not(:disabled) { transform: scale(0.97); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
  ${reduced} { transition: none; }
  ${(p) => variants[p.$variant ?? 'primary']}
`;

export const Section = styled.section`
  padding: 128px 0;
  ${mobile} { padding: 80px 0; }
`;
export const SectionHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 12px 32px;
`;
export const SectionTitle = styled.h2`
  font-family: var(--font-display); font-weight: 400; font-size: clamp(2.75rem, 7vw, 5rem); line-height: 1.1;
`;

const control = css`
  width: 100%; font: inherit; color: var(--ink); background: var(--paper);
  border: 2px solid var(--muted); border-radius: var(--r-md);
  &::placeholder { color: var(--muted); opacity: 1; }
  &[aria-invalid='true'] { border-color: var(--red); }
`;
export const Input = styled.input`
  ${control}
  min-height: 52px; padding: 0 16px; font-size: 1.125rem;
`;
export const Textarea = styled.textarea`
  ${control}
  min-height: 48px; padding: 8px 16px; resize: vertical; line-height: 1.6;
`;
export const Field = styled.div`
  display: grid; gap: 8px; width: 100%;
  label { font-weight: 700; }
`;
export const Hint = styled.p`font-size: 0.9rem; color: var(--muted);`;
export const ErrorText = styled.p.attrs({ 'data-testid': 'field-error' })`
  font-size: 0.95rem; color: var(--red); font-weight: 700;
`;
export const CheckField = styled.div`
  display: grid; grid-template-columns: 24px 1fr; align-items: center; gap: 4px 12px;
  input { width: 24px; height: 24px; margin: 0; accent-color: var(--black); }
  label { font-weight: 600; padding: 8px 0; cursor: pointer; }
  ${Hint}, ${ErrorText} { grid-column: 2; }
`;

export const None = styled.p.attrs({ 'data-testid': 'none' })`padding: 32px 0; color: var(--muted);`;

export const TwoColumns = styled.div`
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 48px; align-items: start;
  ${tablet} { grid-template-columns: minmax(0, 1fr); gap: 40px; }
`;
