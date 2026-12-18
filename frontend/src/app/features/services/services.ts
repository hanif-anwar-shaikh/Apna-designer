import { NgOptimizedImage } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  LucideArrowRight,
  LucideArrowUpRight,
  LucideBedDouble,
  LucideBriefcaseBusiness,
  LucideBuilding2,
  LucideCheck,
  LucideClock,
  LucideCookingPot,
  LucideHome,
  LucideRuler,
  LucideSofa,
} from '@lucide/angular';

import { SERVICES_LIST, ServiceItem } from '../../core/config/services.data';
import { SITE_CONFIG } from '../../core/config/site.config';
import { ChatbotStateService } from '../../core/services/chatbot-state.service';
import { SeoService } from '../../core/services/seo.service';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-services',
  imports: [
    NgOptimizedImage,
    RouterLink,
    FaIconComponent,
    RevealOnScrollDirective,
    LucideArrowRight,
    LucideArrowUpRight,
    LucideCheck,
    LucideClock,
    LucideRuler,
    LucideHome,
    LucideBuilding2,
    LucideCookingPot,
    LucideBedDouble,
    LucideSofa,
    LucideBriefcaseBusiness,
  ],
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class ServicesComponent implements OnInit {
  protected readonly site = SITE_CONFIG;
  protected readonly services = SERVICES_LIST;
  protected readonly faWhatsapp = faWhatsapp;

  private readonly seo = inject(SeoService);
  private readonly chatbotState = inject(ChatbotStateService);

  private readonly serviceLabelMap: Record<ServiceItem['slug'], string> = {
    residential: 'Residential Full Home',
    commercial: 'Commercial Interiors',
    'modular-kitchen': 'Modular Kitchen',
    bedroom: 'Bedroom Design',
    'living-room': 'Living Room Design',
    office: 'Office Interiors',
  };

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Interior Design Services in Mumbai | Apna designer',
      description:
        'Explore residential turnkey interiors, modular kitchens, master bedrooms, living rooms, commercial showrooms, and office design services in Mumbai.',
      path: '/services',
      image: '/images/kitchen-hob-fluted-gold-backsplash.jpeg',
    });
  }

  protected getContactServiceValue(slug: ServiceItem['slug']): string {
    return this.serviceLabelMap[slug];
  }

  protected openServiceChat(slug: ServiceItem['slug']): void {
    this.chatbotState.open(this.serviceLabelMap[slug]);
  }
}
