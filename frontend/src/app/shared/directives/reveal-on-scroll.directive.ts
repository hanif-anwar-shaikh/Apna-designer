import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AnimationService } from '../../core/services/animation.service';

@Directive({
  selector: '[appRevealOnScroll]',
})
export class RevealOnScrollDirective {
  readonly revealDelay = input<number>(0);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animation = inject(AnimationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (this.animation.prefersReducedMotion() || !this.animation.ensureScrollTrigger()) {
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      const element = this.el.nativeElement;
      const ctx = gsap.context(() => {
        gsap.from(element, {
          opacity: 0,
          y: 28,
          duration: 0.72,
          delay: this.revealDelay(),
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 87%',
            once: true,
          },
        });
      }, element);

      this.destroyRef.onDestroy(() => ctx.revert());
    });
  }
}
