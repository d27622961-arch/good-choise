import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function usePageTransitionMotion(routeKey: string) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [routeKey]);

  return containerRef;
}

export function useHeroMotion(active: boolean) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!active || !heroRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '[data-hero-reveal]',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.09, clearProps: 'transform,opacity' }
      ).fromTo(
        '[data-hero-media]',
        { opacity: 0, scale: 0.98 },
        { opacity: 1, scale: 1, duration: 0.7, clearProps: 'opacity' },
        '-=0.4'
      );

      // Continuous subtle breathing, body sway, and slight head tilt GSAP animation on the hero doll
      gsap.to('[data-hero-media]', {
        y: -4,
        rotation: 0.4,
        repeat: -1,
        yoyo: true,
        duration: 4.2,
        ease: 'sine.inOut',
      });
    }, heroRef);

    return () => ctx.revert();
  }, [active]);

  return heroRef;
}

export function useScrollRevealGrid(dependencyKey: string) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scopeRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const groups = gsap.utils.toArray<HTMLElement>('[data-reveal-group]');

      if (groups.length > 0) {
        groups.forEach((group) => {
          const cards = group.querySelectorAll<HTMLElement>('[data-reveal-card]');
          if (cards.length === 0) return;

          gsap.fromTo(
            cards,
            { y: 12 },
            {
              y: 0,
              duration: 0.4,
              stagger: 0.03,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: group,
                start: 'top 95%',
                once: true,
              },
            }
          );
        });
      } else {
        const cards = gsap.utils.toArray<HTMLElement>('[data-reveal-card]');
        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { y: 12 },
            {
              y: 0,
              duration: 0.4,
              stagger: 0.025,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 95%',
                once: true,
              },
            }
          );
        }
      }

      const banners = gsap.utils.toArray<HTMLElement>('[data-reveal-banner]');
      banners.forEach((banner) => {
        gsap.fromTo(
          banner,
          { y: 10 },
          {
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: banner,
              start: 'top 95%',
              once: true,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    }, scopeRef);

    return () => ctx.revert();
  }, [dependencyKey]);

  return scopeRef;
}

