import { NgOptimizedImage } from '@angular/common';
import { Component, DestroyRef, ElementRef, OnInit, afterNextRender, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  LucideArrowRight,
  LucideClock,
  LucideCompass,
  LucideRuler,
  LucideShieldCheck,
  LucideSparkles,
} from '@lucide/angular';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { SITE_CONFIG } from '../../core/config/site.config';
import { AnimationService } from '../../core/services/animation.service';
import { ChatbotStateService } from '../../core/services/chatbot-state.service';
import { SeoService } from '../../core/services/seo.service';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

interface StudioLeaderRole {
  readonly initials: string;
  readonly roleTitle: string;
  readonly department: string;
  readonly experience: string;
  readonly focus: string;
}

interface StudioValuePillar {
  readonly title: string;
  readonly summary: string;
  readonly icon: 'shield' | 'sparkles' | 'ruler' | 'clock';
}

@Component({
  selector: 'app-about',
  imports: [
    NgOptimizedImage,
    RouterLink,
    FaIconComponent,
    RevealOnScrollDirective,
    LucideArrowRight,
    LucideShieldCheck,
    LucideSparkles,
    LucideRuler,
    LucideClock,
    LucideCompass,
  ],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class AboutComponent implements OnInit {
  protected readonly site = SITE_CONFIG;
  protected readonly faWhatsapp = faWhatsapp;

  protected readonly studioRoles: readonly StudioLeaderRole[] = [
    {
      initials: 'AD',
      roleTitle: 'Principal Interior Architect',
      department: 'Spatial Planning & Concept Direction',
      experience: '12+ Years · Mumbai',
      focus: 'Leads civil layout optimization, material palettes, and heritage-modern fusion residences.',
    },
    {
      initials: 'MJ',
      roleTitle: 'Head of Modular & Joinery Engineering',
      department: 'Kitchens, Wardrobes & CNC Millwork',
      experience: '10+ Years · Factory Craft',
      focus: 'Oversees BWP marine-ply specifications, Gola profile tolerances, and hardware calibration.',
    },
    {
      initials: 'VL',
      roleTitle: 'Lead 3D Visualization & Lighting Designer',
      department: 'Photorealistic 3D & Cove Lighting',
      experience: '8+ Years · Lighting Scenes',
      focus: 'Produces accurate multi-angle renders so clients preview daylight and warm/cool LED moods early.',
    },
    {
      initials: 'SE',
      roleTitle: 'Turnkey Site & MEP Coordinator',
      department: 'Site Execution & Society Compliance',
      experience: '9+ Years · On-Site Delivery',
      focus: 'Manages daily site milestones, plumbing/electrical coordination, and 72-point snag handovers.',
    },
  ];

  protected readonly valuePillars: readonly StudioValuePillar[] = [
    {
      title: 'Transparent Itemized BOQs',
      summary:
        'Every laminate code, hardware brand, civil modification, and lighting fixture is itemized upfront before work begins.',
      icon: 'shield',
    },
    {
      title: 'Visual Clarity Before Carpentry',
      summary:
        'Multiple 3D lighting and finish options let you compare fluted glass vs. solid walnut or warm vs. cool cove lighting confidently.',
      icon: 'sparkles',
    },
    {
      title: 'Engineered for Coastal Mumbai',
      summary:
        'Moisture-resistant BWP plywood, termite-treated timber, and corrosion-safe hardware tailored for Mumbai humidity.',
      icon: 'ruler',
    },
    {
      title: 'Single-Team Turnkey Accountability',
      summary:
        'One dedicated studio manages 3D design, civil contractors, modular joinery, and final soft-furnishing handover.',
      icon: 'clock',
    },
  ];

  private readonly seo = inject(SeoService);
  private readonly animation = inject(AnimationService);
  private readonly chatbotState = inject(ChatbotStateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly parallaxImgRef = viewChild<ElementRef<HTMLElement>>('aboutParallaxImg');

  constructor() {
    afterNextRender(() => {
      const target = this.parallaxImgRef()?.nativeElement;
      if (
        !target ||
        this.animation.prefersReducedMotion() ||
        !this.animation.ensureScrollTrigger()
      ) {
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.fromTo(
          target,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: target,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }, target);
      this.destroyRef.onDestroy(() => ctx.revert());
    });
  }

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'About Our Mumbai Studio | Apna designer',
      description:
        'Meet Apna designer, a Mumbai interior architecture studio blending bespoke 3D visualization, precision joinery, and reliable turnkey execution.',
      path: '/about',
      image: '/images/living-emerald-marble-wall.jpeg',
    });
  }

  protected openChat(): void {
    this.chatbotState.open();
  }
}
