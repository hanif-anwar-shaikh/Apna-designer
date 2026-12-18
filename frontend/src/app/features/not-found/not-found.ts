import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { LucideArrowRight, LucideCompass } from '@lucide/angular';

import { ChatbotStateService } from '../../core/services/chatbot-state.service';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, FaIconComponent, LucideCompass, LucideArrowRight],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
})
export class NotFoundComponent implements OnInit {
  protected readonly faWhatsapp = faWhatsapp;
  private readonly seo = inject(SeoService);
  private readonly chatbotState = inject(ChatbotStateService);

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: '404 Page Not Found | Apna designer',
      description: 'The requested page could not be found on Apna designer Mumbai.',
      path: '/404',
    });
  }

  protected openChat(): void {
    this.chatbotState.open();
  }
}
