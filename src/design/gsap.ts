import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export const MOTION_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)';

export { gsap, ScrollTrigger };
