import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faFacebookF,
  faInstagram,
  faLinkedinIn,
  faWhatsapp,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  LucideArrowUpRight,
  LucideClock,
  LucideMail,
  LucideMapPin,
  LucidePhone,
} from '@lucide/angular';

import { SERVICES_LIST } from '../../../core/config/services.data';
import { SITE_CONFIG, SocialProfileItem } from '../../../core/config/site.config';
import { ChatbotStateService } from '../../../core/services/chatbot-state.service';

@Component({
  selector: 'app-footer',
  imports: [
    NgOptimizedImage,
    RouterLink,
    FaIconComponent,
    LucideMapPin,
    LucidePhone,
    LucideMail,
    LucideClock,
    LucideArrowUpRight,
  ],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class FooterComponent {
  protected readonly site = SITE_CONFIG;
  protected readonly services = SERVICES_LIST;
  protected readonly currentYear = new Date().getFullYear();

  private readonly chatbotState = inject(ChatbotStateService);

  private readonly brandIconMap: Record<SocialProfileItem['platform'], IconDefinition> = {
    whatsapp: faWhatsapp,
    instagram: faInstagram,
    facebook: faFacebookF,
    linkedin: faLinkedinIn,
    youtube: faYoutube,
  };

  protected getSocialIcon(platform: SocialProfileItem['platform']): IconDefinition {
    return this.brandIconMap[platform];
  }

  protected openWhatsAppDrawer(): void {
    this.chatbotState.open();
  }
}
