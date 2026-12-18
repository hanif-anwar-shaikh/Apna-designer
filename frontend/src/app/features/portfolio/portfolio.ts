import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideArrowRight, LucideLayers } from '@lucide/angular';

import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  PortfolioCategory,
  PortfolioProject,
  ProjectImageAsset,
} from '../../core/config/portfolio.data';
import { SeoService } from '../../core/services/seo.service';
import { LightboxModalComponent } from '../../shared/components/lightbox-modal/lightbox-modal';
import { ProjectCardComponent } from '../../shared/components/project-card/project-card';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-portfolio',
  imports: [
    RouterLink,
    ProjectCardComponent,
    LightboxModalComponent,
    RevealOnScrollDirective,
    LucideArrowRight,
    LucideLayers,
  ],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
})
export class PortfolioComponent implements OnInit {
  protected readonly categories = PORTFOLIO_CATEGORIES;
  protected readonly allProjects = PORTFOLIO_PROJECTS;
  protected readonly activeCategory = signal<PortfolioCategory>('All');

  protected readonly filteredProjects = computed(() => {
    const selected = this.activeCategory();
    if (selected === 'All') {
      return this.allProjects;
    }
    return this.allProjects.filter((project) => project.category === selected);
  });

  protected readonly lightboxOpen = signal(false);
  protected readonly lightboxImages = signal<readonly ProjectImageAsset[]>([]);
  protected readonly lightboxIndex = signal(0);

  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Mumbai Interior Design Portfolio | Apna designer',
      description:
        'Browse 7 completed Mumbai residential projects across living rooms, modular kitchens, master bedrooms, and convertible suites.',
      path: '/portfolio',
      image: '/images/hero-heritage-jhula-pooja-living.jpeg',
    });

    const sub = this.route.queryParamMap.subscribe((params) => {
      const cat = params.get('category');
      if (cat && (this.categories as readonly string[]).includes(cat)) {
        this.activeCategory.set(cat as PortfolioCategory);
      }
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  protected selectCategory(category: PortfolioCategory): void {
    this.activeCategory.set(category);
  }

  protected getCategoryCount(category: PortfolioCategory): number {
    if (category === 'All') {
      return this.allProjects.length;
    }
    return this.allProjects.filter((p) => p.category === category).length;
  }

  protected openProjectLightbox(project: PortfolioProject): void {
    this.lightboxImages.set(project.gallery);
    this.lightboxIndex.set(0);
    this.lightboxOpen.set(true);
  }

  protected closeLightbox(): void {
    this.lightboxOpen.set(false);
  }
}
