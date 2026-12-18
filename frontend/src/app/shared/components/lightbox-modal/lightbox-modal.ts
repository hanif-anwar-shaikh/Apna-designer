import { DOCUMENT, NgOptimizedImage, isPlatformBrowser } from '@angular/common';
import {
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { LucideChevronLeft, LucideChevronRight, LucideX } from '@lucide/angular';

import { ProjectImageAsset } from '../../../core/config/portfolio.data';

@Component({
  selector: 'app-lightbox-modal',
  imports: [NgOptimizedImage, LucideX, LucideChevronLeft, LucideChevronRight],
  templateUrl: './lightbox-modal.html',
  styleUrl: './lightbox-modal.scss',
})
export class LightboxModalComponent {
  readonly images = input.required<readonly ProjectImageAsset[]>();
  readonly isOpen = input.required<boolean>();
  readonly initialIndex = input(0);
  readonly closed = output<void>();

  protected readonly activeIndex = signal(0);
  protected readonly currentImage = computed(() => {
    const list = this.images();
    if (list.length === 0) return null;
    const safeIdx = ((this.activeIndex() % list.length) + list.length) % list.length;
    return list[safeIdx];
  });

  private touchStartX: number | null = null;
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.activeIndex.set(this.initialIndex());
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      const onKeyDown = (event: KeyboardEvent) => {
        if (!this.isOpen()) return;
        if (event.key === 'Escape') {
          this.close();
        } else if (event.key === 'ArrowRight') {
          this.next();
        } else if (event.key === 'ArrowLeft') {
          this.prev();
        }
      };

      window.addEventListener('keydown', onKeyDown);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('keydown', onKeyDown);
        this.document.body.style.overflow = '';
      });

      effect(() => {
        this.document.body.style.overflow = this.isOpen() ? 'hidden' : '';
      });
    }
  }

  protected close(): void {
    this.closed.emit();
  }

  protected next(): void {
    const count = this.images().length;
    if (count > 1) {
      this.activeIndex.update((i) => (i + 1) % count);
    }
  }

  protected prev(): void {
    const count = this.images().length;
    if (count > 1) {
      this.activeIndex.update((i) => (i - 1 + count) % count);
    }
  }

  protected onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX ?? null;
  }

  protected onTouchEnd(event: TouchEvent): void {
    if (this.touchStartX === null) return;
    const endX = event.changedTouches[0]?.clientX ?? this.touchStartX;
    const delta = endX - this.touchStartX;
    this.touchStartX = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) this.next();
      else this.prev();
    }
  }
}
