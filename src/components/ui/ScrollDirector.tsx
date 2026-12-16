'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { rig } from '@/lib/rig';
import { setLenis } from '@/lib/scroll';
import { prefersReducedMotion } from '@/lib/quality';

/**
 * Smooth scrolling (Lenis) + the scroll → scene bindings that drive the globe's
 * composition: hero → services → receded behind projects/about → partly back for contact.
 */
export function ScrollDirector() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    if (!prefersReducedMotion()) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      setLenis(lenis);
      lenis.on('scroll', ScrollTrigger.update);
      lenis.on('scroll', (l: Lenis) => {
        rig.scrollVelocity = l.velocity;
        rig.page = l.progress;
      });
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // without Lenis (reduced motion): derive the same values from native scroll
    let lastY = window.scrollY;
    const onNativeScroll = () => {
      if (lenis) return;
      const y = window.scrollY;
      rig.scrollVelocity = y - lastY;
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      rig.page = max > 0 ? y / max : 0;
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    // velocity decays to zero when scrolling stops
    const decay = () => {
      rig.scrollVelocity *= 0.9;
    };
    gsap.ticker.add(decay);

    const bind = (key: 'scroll' | 'recede' | 'contact') => (self: ScrollTrigger) => {
      rig[key] = self.progress;
    };

    const triggers = [
      ScrollTrigger.create({
        trigger: '#services',
        start: 'top bottom',
        end: 'top top',
        onUpdate: bind('scroll'),
        onRefresh: bind('scroll'),
      }),
      ScrollTrigger.create({
        trigger: '#projects',
        start: 'top 75%',
        end: 'top 15%',
        onUpdate: bind('recede'),
        onRefresh: bind('recede'),
      }),
      ScrollTrigger.create({
        trigger: '#contact',
        start: 'top 85%',
        end: 'top 25%',
        onUpdate: bind('contact'),
        onRefresh: bind('contact'),
      }),
    ];

    // section reveal: elements marked data-reveal fade/slide in once
    const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]').map((el) =>
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 36 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        },
      ),
    );

    // fonts change line heights → recompute trigger positions once they are in
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      triggers.forEach((t) => t.kill());
      reveals.forEach((r) => {
        r.scrollTrigger?.kill();
        r.kill();
      });
      if (tick) gsap.ticker.remove(tick);
      gsap.ticker.remove(decay);
      window.removeEventListener('scroll', onNativeScroll);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
