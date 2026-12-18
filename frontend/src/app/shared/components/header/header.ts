import { DOCUMENT, NgOptimizedImage, isPlatformBrowser } from '@angular/common';
import {
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { LucideArrowUpRight, LucideMenu, LucidePhone, LucideX } from '@lucide/angular';
import { filter } from 'rxjs';

import { SITE_CONFIG } from '../../../core/config/site.config';
import { ChatbotStateService } from '../../../core/services/chatbot-state.service';

@Component({
  selector: 'app-header',
  imports: [
    NgOptimizedImage,
    RouterLink,
    RouterLinkActive,
    FaIconComponent,
    LucideMenu,
    LucideX,
    LucidePhone,
    LucideArrowUpRight,
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class HeaderComponent {
  protected readonly site = SITE_CONFIG;
  protected readonly faWhatsapp = faWhatsapp;
  protected readonly isScrolled = signal(false);
  protected readonly isHomeRoute = signal(true);
  protected readonly mobileMenuOpen = signal(false);

  protected readonly isSolidHeader = computed(
    () => this.isScrolled() || !this.isHomeRoute() || this.mobileMenuOpen(),
  );

  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly chatbotState = inject(ChatbotStateService);

  constructor() {
    this.isHomeRoute.set(this.router.url === '/' || this.router.url.startsWith('/?'));

    const navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((event) => {
        this.isHomeRoute.set(event.urlAfterRedirects === '/');
        this.closeMobileMenu();
      });
    this.destroyRef.onDestroy(() => navSub.unsubscribe());

    if (isPlatformBrowser(this.platformId)) {
      const onScroll = () => {
        this.isScrolled.set(window.scrollY > 36);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.mobileMenuOpen()) {
          this.closeMobileMenu();
        }
      };

      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('keydown', onKeyDown);

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('keydown', onKeyDown);
        this.document.body.style.overflow = '';
      });

      effect(() => {
        this.document.body.style.overflow = this.mobileMenuOpen() ? 'hidden' : '';
      });
    }
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected openConsultationChat(): void {
    this.closeMobileMenu();
    this.chatbotState.open();
  }
}
