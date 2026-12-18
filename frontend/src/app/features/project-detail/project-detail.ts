import { NgOptimizedImage } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  LucideArrowLeft,
  LucideArrowRight,
  LucideCheck,
  LucideClock,
  LucideLayers,
  LucideMapPin,
  LucideMaximize2,
  LucideRuler,
} from '@lucide/angular';

import { PORTFOLIO_PROJECTS } from '../../core/config/portfolio.data';
import { ChatbotStateService } from '../../core/services/chatbot-state.service';
import { SeoService } from '../../core/services/seo.service';
import { LightboxModalComponent } from '../../shared/components/lightbox-modal/lightbox-modal';
import { ProjectCardComponent } from '../../shared/components/project-card/project-card';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-project-detail',
  imports: [
    NgOptimizedImage,
    RouterLink,
    FaIconComponent,
    LightboxModalComponent,
    ProjectCardComponent,
    RevealOnScrollDirective,
    LucideArrowLeft,
    LucideArrowRight,
    LucideMapPin,
    LucideRuler,
    LucideClock,
    LucideLayers,
    LucideMaximize2,
    LucideCheck,
  ],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetailComponent {
  readonly slug = input<string>('');

  protected readonly faWhatsapp = faWhatsapp;
  protected readonly lightboxOpen = signal(false);
  protected readonly lightboxIndex = signal(0);

  protected readonly project = computed(
    () => PORTFOLIO_PROJECTS.find((item) => item.slug === this.slug()) ?? null,
  );

  protected readonly relatedProjects = computed(() =>
    PORTFOLIO_PROJECTS.filter((item) => item.slug !== this.slug()).slice(0, 2),
  );

  private readonly seo = inject(SeoService);
  private readonly chatbotState = inject(ChatbotStateService);

  constructor() {
    effect(() => {
      const current = this.project();
      if (current) {
        this.seo.updatePageMeta({
          title: `${current.title} (${current.location}) | Apna designer`,
          description: current.summary,
          path: `/portfolio/${current.slug}`,
          image: current.coverImage.src,
        });
      } else {
        this.seo.updatePageMeta({
          title: 'Project Not Found | Apna designer Mumbai',
          description: 'Explore residential interior design case studies by Apna designer Mumbai.',
          path: '/portfolio',
        });
      }
    });
  }

  protected openGalleryAt(index: number): void {
    this.lightboxIndex.set(index);
    this.lightboxOpen.set(true);
  }

  protected closeLightbox(): void {
    this.lightboxOpen.set(false);
  }

  protected openSimilarProjectChat(category: string): void {
    this.chatbotState.open(category);
  }
}
