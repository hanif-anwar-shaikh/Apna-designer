import { NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { LucideMoveHorizontal } from '@lucide/angular';

import { ProjectImageAsset } from '../../../core/config/portfolio.data';

@Component({
  selector: 'app-before-after-slider',
  imports: [NgOptimizedImage, LucideMoveHorizontal],
  templateUrl: './before-after-slider.html',
  styleUrl: './before-after-slider.scss',
})
export class BeforeAfterSliderComponent {
  readonly beforeImage = input.required<ProjectImageAsset>();
  readonly afterImage = input.required<ProjectImageAsset>();
  readonly beforeLabel = input('Before');
  readonly afterLabel = input('After');

  protected readonly position = signal(50);
  protected readonly isDragging = signal(false);

  private readonly containerRef = viewChild<ElementRef<HTMLElement>>('sliderBox');

  protected onPointerDown(event: PointerEvent): void {
    const el = this.containerRef()?.nativeElement;
    if (!el) return;
    el.setPointerCapture(event.pointerId);
    this.isDragging.set(true);
    this.updatePositionFromClientX(event.clientX, el);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.isDragging()) return;
    const el = this.containerRef()?.nativeElement;
    if (!el) return;
    this.updatePositionFromClientX(event.clientX, el);
  }

  protected onPointerUp(event: PointerEvent): void {
    const el = this.containerRef()?.nativeElement;
    if (el && el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    this.isDragging.set(false);
  }

  protected onHandleKeyDown(event: KeyboardEvent): void {
    const step = event.shiftKey ? 10 : 4;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.position.update((v) => Math.max(5, v - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.position.update((v) => Math.min(95, v + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.position.set(5);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.position.set(95);
    }
  }

  private updatePositionFromClientX(clientX: number, container: HTMLElement): void {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    this.position.set(Math.min(95, Math.max(5, Math.round(pct))));
  }
}
