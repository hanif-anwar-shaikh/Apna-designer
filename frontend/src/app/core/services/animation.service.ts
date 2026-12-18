import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Injectable({ providedIn: 'root' })
export class AnimationService {
  private readonly platformId = inject(PLATFORM_ID);
  private registered = false;

  get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  prefersReducedMotion(): boolean {
    if (!this.isBrowser || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  ensureScrollTrigger(): boolean {
    if (!this.isBrowser || typeof window.matchMedia !== 'function') {
      return false;
    }
    if (!this.registered) {
      gsap.registerPlugin(ScrollTrigger);
      this.registered = true;
    }
    return true;
  }

  createRevealContext(
    scopeElement: HTMLElement,
    selector = '[data-reveal]',
  ): (() => void) | null {
    if (this.prefersReducedMotion() || !this.ensureScrollTrigger()) {
      return null;
    }

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(selector, scopeElement);
      targets.forEach((el, index) => {
        gsap.from(el, {
          opacity: 0,
          y: 26,
          duration: 0.72,
          delay: (index % 3) * 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, scopeElement);

    return () => ctx.revert();
  }

  animateNumberCounter(
    element: HTMLElement,
    targetValue: number,
    suffix: string,
    triggerElement: HTMLElement,
  ): (() => void) | null {
    if (this.prefersReducedMotion() || !this.ensureScrollTrigger()) {
      element.textContent = `${targetValue}${suffix}`;
      return null;
    }

    const state = { current: 0 };
    const ctx = gsap.context(() => {
      gsap.to(state, {
        current: targetValue,
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: triggerElement,
          start: 'top 85%',
          once: true,
        },
        onUpdate: () => {
          element.textContent = `${Math.round(state.current)}${suffix}`;
        },
      });
    }, triggerElement);

    return () => ctx.revert();
  }
}
