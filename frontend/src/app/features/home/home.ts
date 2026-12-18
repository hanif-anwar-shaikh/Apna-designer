import { NgOptimizedImage } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  LucideArrowRight,
  LucideArrowUpRight,
  LucideAward,
  LucideBedDouble,
  LucideBriefcaseBusiness,
  LucideBuilding2,
  LucideChevronLeft,
  LucideChevronRight,
  LucideCompass,
  LucideCookingPot,
  LucideHome,
  LucideLayers,
  LucideQuote,
  LucideRuler,
  LucideSofa,
  LucideStar,
} from '@lucide/angular';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import {
  BEFORE_AFTER_COMPARISON,
  HERO_SLIDES,
  PORTFOLIO_PROJECTS,
} from '../../core/config/portfolio.data';
import { SERVICES_LIST, ServiceItem } from '../../core/config/services.data';
import { SITE_CONFIG } from '../../core/config/site.config';
import { AnimationService } from '../../core/services/animation.service';
import { ChatbotStateService } from '../../core/services/chatbot-state.service';
import { SeoService } from '../../core/services/seo.service';
import { BeforeAfterSliderComponent } from '../../shared/components/before-after-slider/before-after-slider';
import { ProjectCardComponent } from '../../shared/components/project-card/project-card';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-home',
  imports: [
    NgOptimizedImage,
    RouterLink,
    FaIconComponent,
    ProjectCardComponent,
    BeforeAfterSliderComponent,
    RevealOnScrollDirective,
    LucideArrowRight,
    LucideArrowUpRight,
    LucideChevronLeft,
    LucideChevronRight,
    LucideHome,
    LucideCookingPot,
    LucideBedDouble,
    LucideSofa,
    LucideBuilding2,
    LucideBriefcaseBusiness,
    LucideCompass,
    LucideLayers,
    LucideRuler,
    LucideAward,
    LucideQuote,
    LucideStar,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  protected readonly site = SITE_CONFIG;
  protected readonly heroSlides = HERO_SLIDES;
  protected readonly comparison = BEFORE_AFTER_COMPARISON;
  protected readonly faWhatsapp = faWhatsapp;

  protected readonly photoServices = SERVICES_LIST.filter((s) => s.hasPhoto);
  protected readonly nonPhotoServices = SERVICES_LIST.filter((s) => !s.hasPhoto);
  protected readonly featuredProjects = PORTFOLIO_PROJECTS.filter((p) => p.featured);

  protected readonly activeSlideIndex = signal(0);
  protected readonly isHeroPaused = signal(false);
  protected readonly activeSlide = computed(
    () => this.heroSlides[this.activeSlideIndex()] ?? this.heroSlides[0],
  );

  private readonly counterRefs = viewChildren<ElementRef<HTMLElement>>('counterEl');
  private readonly statCardRefs = viewChildren<ElementRef<HTMLElement>>('statCardEl');
  private readonly heroMediaRef = viewChildren<ElementRef<HTMLElement>>('heroParallaxLayer');

  private readonly seo = inject(SeoService);
  private readonly animation = inject(AnimationService);
  private readonly chatbotState = inject(ChatbotStateService);
  private readonly destroyRef = inject(DestroyRef);

  private touchStartX: number | null = null;

  constructor() {
    afterNextRender(() => {
      if (!this.animation.isBrowser) return;

      // Auto-advance hero slider unless user prefers reduced motion
      if (!this.animation.prefersReducedMotion()) {
        const timerId = window.setInterval(() => {
          if (!this.isHeroPaused()) {
            this.nextSlide();
          }
        }, 6200);
        this.destroyRef.onDestroy(() => window.clearInterval(timerId));
      }

      // Animate number counters cleanly via GSAP ScrollTrigger
      const cleanups: Array<() => void> = [];
      const counters = this.counterRefs();
      const cards = this.statCardRefs();

      counters.forEach((counterRef, idx) => {
        const stat = this.site.stats[idx];
        const trigger = cards[idx]?.nativeElement ?? counterRef.nativeElement;
        if (stat) {
          const teardown = this.animation.animateNumberCounter(
            counterRef.nativeElement,
            stat.value,
            stat.suffix,
            trigger,
          );
          if (teardown) cleanups.push(teardown);
        }
      });

      // Subtle hero parallax effect
      const heroLayer = this.heroMediaRef()[0]?.nativeElement;
      if (heroLayer && this.animation.ensureScrollTrigger() && !this.animation.prefersReducedMotion()) {
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          gsap.to(heroLayer, {
            yPercent: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: heroLayer,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }, heroLayer);
        cleanups.push(() => ctx.revert());
      }

      this.destroyRef.onDestroy(() => cleanups.forEach((fn) => fn()));
    });
  }

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Apna designer | Bespoke Interior Design Studio in Mumbai',
      description:
        'Mumbai residential interior designers crafting luxury living rooms, modular kitchens, master bedrooms, and turnkey spaces with 3D lighting clarity.',
      path: '/',
      image: '/images/hero-emerald-living-room.jpeg',
    });
  }

  protected goToSlide(index: number): void {
    const count = this.heroSlides.length;
    this.activeSlideIndex.set(((index % count) + count) % count);
  }

  protected nextSlide(): void {
    this.goToSlide(this.activeSlideIndex() + 1);
  }

  protected prevSlide(): void {
    this.goToSlide(this.activeSlideIndex() - 1);
  }

  protected setHeroPaused(paused: boolean): void {
    this.isHeroPaused.set(paused);
  }

  protected onHeroTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX ?? null;
  }

  protected onHeroTouchEnd(event: TouchEvent): void {
    if (this.touchStartX === null) return;
    const endX = event.changedTouches[0]?.clientX ?? this.touchStartX;
    const delta = endX - this.touchStartX;
    this.touchStartX = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) this.nextSlide();
      else this.prevSlide();
    }
  }

  protected openConsultationChat(service?: string): void {
    this.chatbotState.open(service);
  }

  protected getStarRange(rating: number): number[] {
    return Array.from({ length: rating }, (_, i) => i);
  }

  protected getServiceIconKind(service: ServiceItem): ServiceItem['iconName'] {
    return service.iconName;
  }
}
