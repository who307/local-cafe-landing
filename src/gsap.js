// 첫 화면을 그린 뒤 motion.js가 따로 불러온다 (첫 로딩을 막지 않게)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// 폰트가 늦게 들어오면 글자 높이가 바뀌어 스크롤 기준점이 어긋난다 → 다시 잰다
document.fonts?.ready.then(() => ScrollTrigger.refresh());

export { gsap, ScrollTrigger };
