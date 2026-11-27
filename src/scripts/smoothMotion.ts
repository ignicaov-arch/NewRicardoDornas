import 'lenis/dist/lenis.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

document.documentElement.classList.add('js');

export function setupLenis144Hz(): () => void {
  const lenis = new Lenis({
    respectReducedMotion: false,
    lerp: 0.06,
    wheelMultiplier: 1.1,
    overscroll: true,
    smoothWheel: true,
    syncTouch: true,
    syncTouchLerp: 0.075,
    touchMultiplier: 1.4,
    autoRaf: false,
    prevent: (node: HTMLElement) =>
      Boolean(node.closest('[data-lenis-prevent], dialog, .scrollable-modal'))
  });

  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);

  const onLenisTick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(onLenisTick);
  gsap.ticker.lagSmoothing(0);

  const ctx = gsap.context(() => {
    const heroAvatar = document.querySelector<HTMLElement>('.rd-hero-parallax');
    const heroCard = document.querySelector<HTMLElement>('.rd-profile-card');
    if (heroAvatar && heroCard) {
      gsap.to(heroAvatar, {
        yPercent: -6,
        ease: 'none',
        scrollTrigger: {
          trigger: heroCard,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.45
        }
      });
    }

    const revealItems = gsap.utils.toArray<HTMLElement>('.rd-reveal');
    revealItems.forEach((item, index) => {
      gsap.from(item, {
        y: 14,
        opacity: 0.9,
        duration: 0.55,
        delay: Math.min(index * 0.04, 0.24),
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: item,
          start: 'top 92%',
          once: true
        }
      });
    });
  });

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, {
        offset: -88,
        duration: 1.15,
        force: true,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
      });
    });
  });

  let resizeTimer = 0;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    }, 180);
  });
  ro.observe(document.body);

  return () => {
    ro.disconnect();
    ctx.revert();
    gsap.ticker.remove(onLenisTick);
    lenis.off('scroll', ScrollTrigger.update);
    lenis.destroy();
    if (window.__lenis === lenis) delete window.__lenis;
  };
}

setupLenis144Hz();
