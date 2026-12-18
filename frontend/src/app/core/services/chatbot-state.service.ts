import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ChatbotStateService {
  readonly isOpen = signal(false);
  readonly preselectedService = signal<string | null>(null);

  open(serviceName?: string): void {
    if (serviceName) {
      this.preselectedService.set(serviceName);
    }
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((prev) => !prev);
  }

  clearPreselectedService(): void {
    this.preselectedService.set(null);
  }
}
