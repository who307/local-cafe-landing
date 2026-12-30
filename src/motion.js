import { useEffect } from 'react';
import { MOTION } from './styles/media.js';

const idle = () => new Promise((done) => (window.requestIdleCallback ? requestIdleCallback(done, { timeout: 1500 }) : setTimeout(done, 200)));
const nextTask = () => new Promise((done) => setTimeout(done));

let lib;
export const loadGsap = () => (lib ??= idle().then(() => import('./gsap.js')));

// 섹션마다 준비를 한 작업씩 나눠서 한다. 한꺼번에 하면 휴대폰에서 첫 로딩 직후 화면이 멈춘다.
let queue = Promise.resolve();

// build({ gsap, ScrollTrigger })로 만든 움직임은 화면이 사라질 때 모두 되돌린다. 셀렉터는 scope 안에서만 찾는다.
export function useMotion(build, scope) {
  useEffect(() => {
    let context;
    let gone = false;
    queue = queue.then(async () => {
      if (gone) return;
      const tools = await loadGsap();
      await nextTask();
      if (!gone) context = tools.gsap.context(() => build(tools), scope.current);
    }).catch(console.error);
    return () => { gone = true; context?.revert(); };
    // 처음 나타날 때 한 번만 준비한다. build는 화면 상태에 기대지 않는다.
  }, []);
}

// scope 안의 [data-reveal]이 화면에 들어오면 흐릿한 상태에서 떠오른다. 같이 들어온 것끼리는 차례로.
// 숨김은 opacity로만 한다. visibility를 쓰면 화면 밖 입력칸에 Tab으로 갈 수 없다.
export function useReveal(scope) {
  useMotion(({ gsap, ScrollTrigger }) => {
    gsap.matchMedia().add(MOTION, () => {
      // 이미 보고 있는 것은 숨기지 않는다 (#visit 주소로 바로 들어온 경우)
      const items = gsap.utils.toArray('[data-reveal]', scope.current).filter((el) => el.getBoundingClientRect().top > window.innerHeight);
      if (items.length === 0) return;
      gsap.set(items, { opacity: 0, y: 56, filter: 'blur(10px)' });
      ScrollTrigger.batch(items, {
        start: 'top 97%',
        once: true,
        onEnter: (group) => gsap.to(group, {
          opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', stagger: 0.08,
          clearProps: 'opacity,transform,filter',
        }),
      });
    });
  }, scope);
}
