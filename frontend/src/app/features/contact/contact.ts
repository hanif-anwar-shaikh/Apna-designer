import { HttpErrorResponse } from '@angular/common/http';
import { NgOptimizedImage } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import {
  FormField,
  email as emailValidator,
  form,
  maxLength,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  LucideAlertCircle,
  LucideCheckCircle2,
  LucideClock,
  LucideExternalLink,
  LucideLoaderCircle,
  LucideMail,
  LucideMapPin,
  LucidePhone,
  LucideSend,
} from '@lucide/angular';
import { firstValueFrom } from 'rxjs';

import { SITE_CONFIG } from '../../core/config/site.config';
import { ContactEnquiryResponse } from '../../core/models/enquiry.model';
import { ApiService } from '../../core/services/api.service';
import { ChatbotStateService } from '../../core/services/chatbot-state.service';
import { SeoService } from '../../core/services/seo.service';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

interface ContactFormModel {
  name: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  message: string;
  website: string;
}

@Component({
  selector: 'app-contact',
  imports: [
    NgOptimizedImage,
    FormField,
    FaIconComponent,
    RevealOnScrollDirective,
    LucideMapPin,
    LucidePhone,
    LucideMail,
    LucideClock,
    LucideExternalLink,
    LucideSend,
    LucideLoaderCircle,
    LucideCheckCircle2,
    LucideAlertCircle,
  ],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class ContactComponent implements OnInit {
  protected readonly site = SITE_CONFIG;
  protected readonly faWhatsapp = faWhatsapp;

  protected readonly submitStatus = signal<'idle' | 'submitting' | 'success' | 'error'>('idle');
  protected readonly submitResponse = signal<ContactEnquiryResponse | null>(null);
  protected readonly errorMessage = signal<string>('');

  protected readonly model = signal<ContactFormModel>({
    name: '',
    email: '',
    phone: '',
    service: SITE_CONFIG.serviceOptions[0],
    budget: SITE_CONFIG.budgetOptions[2],
    message: '',
    website: '',
  });

  protected readonly contactForm = form(this.model, (schemaPath) => {
    required(schemaPath.name, { message: 'Please enter your full name.' });
    minLength(schemaPath.name, 2, { message: 'Name must be at least 2 characters.' });
    maxLength(schemaPath.name, 120, { message: 'Name cannot exceed 120 characters.' });

    required(schemaPath.email, { message: 'Please enter your email address.' });
    emailValidator(schemaPath.email, { message: 'Enter a valid email address.' });

    required(schemaPath.phone, { message: 'Please provide your phone or WhatsApp number.' });
    validate(schemaPath.phone, ({ value }) => {
      const raw = value().trim();
      if (!raw) return null;
      const digits = raw.replace(/\D/g, '');
      if (!/^\+?[\d\s\-().]{8,24}$/.test(raw) || digits.length < 10 || digits.length > 15) {
        return {
          kind: 'invalidPhone',
          message: 'Enter a valid 10 to 15 digit phone number (e.g. +91 98200 12345).',
        };
      }
      return null;
    });

    required(schemaPath.service, { message: 'Please select a design service.' });
    required(schemaPath.budget, { message: 'Please select an approximate budget.' });

    required(schemaPath.message, { message: 'Tell us briefly about your space or requirement.' });
    minLength(schemaPath.message, 10, {
      message: 'Please write at least 10 characters about your project.',
    });
    maxLength(schemaPath.message, 3000, {
      message: 'Message cannot exceed 3000 characters.',
    });
  });

  protected readonly safeMapUrl: SafeResourceUrl;

  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly chatbotState = inject(ChatbotStateService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      SITE_CONFIG.studioAddress.mapEmbedUrl,
    );
  }

  ngOnInit(): void {
    this.seo.updatePageMeta({
      title: 'Contact Our Mumbai Interior Studio | Apna designer',
      description:
        'Book an interior consultation in Mumbai. Share your residential, modular kitchen, bedroom, or commercial design brief with Apna designer.',
      path: '/contact',
      image: '/images/hero-emerald-living-room.jpeg',
    });

    const sub = this.route.queryParamMap.subscribe((params) => {
      const requestedService = params.get('service');
      if (
        requestedService &&
        (SITE_CONFIG.serviceOptions as readonly string[]).includes(requestedService)
      ) {
        this.model.update((prev) => ({ ...prev, service: requestedService }));
      }
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.errorMessage.set('');

    await submit(this.contactForm, async () => {
      this.submitStatus.set('submitting');
      const payload = this.model();
      try {
        const res = await firstValueFrom(
          this.api.submitContactEnquiry({
            name: payload.name.trim(),
            email: payload.email.trim(),
            phone: payload.phone.trim(),
            service: payload.service,
            budget: payload.budget,
            message: payload.message.trim(),
            website: payload.website,
          }),
        );
        this.submitResponse.set(res);
        this.submitStatus.set('success');
      } catch (err) {
        this.submitStatus.set('error');
        if (err instanceof HttpErrorResponse) {
          if (err.status === 429) {
            this.errorMessage.set(
              'Too many requests from your connection. Please wait a minute or reach us on WhatsApp.',
            );
          } else {
            this.errorMessage.set(this.extractApiErrorMessage(err));
          }
        } else {
          this.errorMessage.set(
            'Network error while reaching the studio server. Please try again or use WhatsApp.',
          );
        }
      }
    });
  }

  protected resetForAnotherEnquiry(): void {
    this.contactForm().reset({
      name: '',
      email: '',
      phone: '',
      service: SITE_CONFIG.serviceOptions[0],
      budget: SITE_CONFIG.budgetOptions[2],
      message: '',
      website: '',
    });
    this.submitResponse.set(null);
    this.errorMessage.set('');
    this.submitStatus.set('idle');
  }

  protected openWhatsAppChat(): void {
    this.chatbotState.open(this.model().service);
  }

  private extractApiErrorMessage(err: HttpErrorResponse): string {
    const detail = err.error?.detail;
    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const firstMsg = detail[0]?.msg;
      if (typeof firstMsg === 'string' && firstMsg.trim()) {
        return firstMsg;
      }
    }
    return 'Unable to submit enquiry right now. Please verify your details or message us on WhatsApp.';
  }
}
