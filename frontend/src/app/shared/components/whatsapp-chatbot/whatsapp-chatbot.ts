import { HttpErrorResponse } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  LucideAlertCircle,
  LucideArrowLeft,
  LucideCheckCircle2,
  LucideLoaderCircle,
  LucideRotateCcw,
  LucideSend,
  LucideX,
} from '@lucide/angular';
import { firstValueFrom } from 'rxjs';

import { CHATBOT_CONFIG, ChatbotStepConfig } from '../../../core/config/chatbot.config';
import { SITE_CONFIG } from '../../../core/config/site.config';
import { ApiService } from '../../../core/services/api.service';
import { ChatbotStateService } from '../../../core/services/chatbot-state.service';

interface ChatMessage {
  readonly id: number;
  readonly sender: 'bot' | 'user';
  readonly text: string;
}

interface ChatbotAnswers {
  service: string;
  propertyType: string;
  budget: string;
  name: string;
  phone: string;
  website: string;
}

const SERVICE_ALIAS_MAP: Record<string, string> = {
  'Living Room': 'Living Room Design',
  Bedroom: 'Bedroom Design',
  'Modular Kitchen': 'Modular Kitchen',
  'Turnkey Suite': 'Residential Full Home',
  Residential: 'Residential Full Home',
  Commercial: 'Commercial Interiors',
  Office: 'Office Interiors',
};

@Component({
  selector: 'app-whatsapp-chatbot',
  imports: [
    FaIconComponent,
    LucideX,
    LucideSend,
    LucideArrowLeft,
    LucideRotateCcw,
    LucideLoaderCircle,
    LucideCheckCircle2,
    LucideAlertCircle,
  ],
  templateUrl: './whatsapp-chatbot.html',
  styleUrl: './whatsapp-chatbot.scss',
})
export class WhatsappChatbotComponent {
  protected readonly config = CHATBOT_CONFIG;
  protected readonly site = SITE_CONFIG;
  protected readonly faWhatsapp = faWhatsapp;
  protected readonly chatbotState = inject(ChatbotStateService);

  protected readonly stepIndex = signal(0);
  protected readonly messages = signal<readonly ChatMessage[]>([
    { id: 1, sender: 'bot', text: CHATBOT_CONFIG.welcomeGreeting },
    { id: 2, sender: 'bot', text: CHATBOT_CONFIG.steps[0].prompt },
  ]);
  protected readonly answers = signal<ChatbotAnswers>({
    service: '',
    propertyType: '',
    budget: '',
    name: '',
    phone: '',
    website: '',
  });

  protected readonly textDraft = signal('');
  protected readonly inputError = signal('');
  protected readonly submissionState = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
  protected readonly apiError = signal('');
  protected readonly savedWaUrl = signal('');
  protected readonly savedLeadId = signal('');

  protected readonly currentStep = computed<ChatbotStepConfig | null>(() => {
    const idx = this.stepIndex();
    return idx < this.config.steps.length ? this.config.steps[idx] : null;
  });

  protected readonly progressPercent = computed(() =>
    Math.min(100, Math.round((this.stepIndex() / this.config.steps.length) * 100)),
  );

  private readonly scrollBodyRef = viewChild<ElementRef<HTMLElement>>('chatScrollBody');
  private readonly api = inject(ApiService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private nextMessageId = 3;

  constructor() {
    effect(() => {
      const requested = this.chatbotState.preselectedService();
      if (!requested || !this.chatbotState.isOpen()) return;

      const resolved = this.resolveServiceOption(requested);
      this.chatbotState.clearPreselectedService();
      if (resolved) {
        this.restartWithService(resolved);
      }
    });

    effect(() => {
      this.messages();
      this.submissionState();
      this.scrollChatToBottom();
    });

    if (isPlatformBrowser(this.platformId)) {
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.chatbotState.isOpen()) {
          this.chatbotState.close();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      this.destroyRef.onDestroy(() => window.removeEventListener('keydown', onKeyDown));
    }
  }

  protected selectQuickReply(option: string): void {
    const step = this.currentStep();
    if (!step || step.inputType !== 'quick-reply') return;
    this.recordAnswerAndAdvance(step.key, option);
  }

  protected onDraftInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.textDraft.set(target?.value ?? '');
    if (this.inputError()) {
      this.inputError.set('');
    }
  }

  protected onHoneypotInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.answers.update((prev) => ({ ...prev, website: target?.value ?? '' }));
  }

  protected submitTextStep(event: Event): void {
    event.preventDefault();
    const step = this.currentStep();
    if (!step || step.inputType === 'quick-reply') return;

    const raw = this.textDraft().trim();
    if (step.key === 'name') {
      if (raw.length < 2 || raw.length > 120) {
        this.inputError.set('Please enter your name (2 to 120 characters).');
        return;
      }
    } else if (step.key === 'phone') {
      const digits = raw.replace(/\D/g, '');
      if (!/^\+?[\d\s\-().]{8,24}$/.test(raw) || digits.length < 10 || digits.length > 15) {
        this.inputError.set('Enter a valid 10 to 15 digit WhatsApp / phone number.');
        return;
      }
    }

    this.textDraft.set('');
    this.inputError.set('');
    this.recordAnswerAndAdvance(step.key, raw);
  }

  protected goBackOneStep(): void {
    const idx = this.stepIndex();
    if (idx <= 0 || this.submissionState() === 'saving') return;

    const prevIndex = idx - 1;
    const prevStep = this.config.steps[prevIndex];
    this.stepIndex.set(prevIndex);
    this.inputError.set('');
    this.apiError.set('');
    this.submissionState.set('idle');

    // Remove the last bot prompt & user reply cleanly
    this.messages.update((msgs) => {
      const trimmed = msgs.slice(0, Math.max(2, msgs.length - 2));
      const lastMsg = trimmed[trimmed.length - 1];
      if (!lastMsg || lastMsg.text !== prevStep.prompt) {
        return [...trimmed, { id: this.nextMessageId++, sender: 'bot', text: prevStep.prompt }];
      }
      return trimmed;
    });

    const currentAns = this.answers();
    const priorValue = currentAns[prevStep.key];
    this.textDraft.set(prevStep.inputType === 'quick-reply' ? '' : priorValue);
  }

  protected restart(): void {
    this.stepIndex.set(0);
    this.answers.set({
      service: '',
      propertyType: '',
      budget: '',
      name: '',
      phone: '',
      website: '',
    });
    this.textDraft.set('');
    this.inputError.set('');
    this.apiError.set('');
    this.savedWaUrl.set('');
    this.savedLeadId.set('');
    this.submissionState.set('idle');
    this.messages.set([
      { id: this.nextMessageId++, sender: 'bot', text: this.config.welcomeGreeting },
      { id: this.nextMessageId++, sender: 'bot', text: this.config.steps[0].prompt },
    ]);
  }

  protected async retrySaveLead(): Promise<void> {
    await this.persistLeadAndOpenWhatsApp();
  }

  private recordAnswerAndAdvance(
    key: ChatbotStepConfig['key'],
    value: string,
  ): void {
    this.answers.update((prev) => ({ ...prev, [key]: value }));
    const nextIdx = this.stepIndex() + 1;
    this.stepIndex.set(nextIdx);

    if (nextIdx < this.config.steps.length) {
      const nextStep = this.config.steps[nextIdx];
      this.messages.update((msgs) => [
        ...msgs,
        { id: this.nextMessageId++, sender: 'user', text: value },
        { id: this.nextMessageId++, sender: 'bot', text: nextStep.prompt },
      ]);
    } else {
      this.messages.update((msgs) => [
        ...msgs,
        { id: this.nextMessageId++, sender: 'user', text: value },
      ]);
      void this.persistLeadAndOpenWhatsApp();
    }
  }

  private async persistLeadAndOpenWhatsApp(): Promise<void> {
    const data = this.answers();
    this.submissionState.set('saving');
    this.apiError.set('');

    try {
      const response = await firstValueFrom(
        this.api.submitWhatsAppLead({
          service: data.service,
          property_type: data.propertyType,
          budget: data.budget,
          name: data.name,
          phone: data.phone,
          website: data.website,
        }),
      );

      this.savedLeadId.set(response.id);
      this.savedWaUrl.set(response.wa_url);
      this.submissionState.set('saved');
      this.messages.update((msgs) => [
        ...msgs,
        { id: this.nextMessageId++, sender: 'bot', text: this.config.completionMessage },
      ]);

      if (isPlatformBrowser(this.platformId)) {
        window.open(response.wa_url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      this.submissionState.set('error');
      this.savedWaUrl.set(this.buildFallbackWaUrl(data));

      if (err instanceof HttpErrorResponse && err.status === 429) {
        this.apiError.set(
          'Rate limit reached. You can still launch WhatsApp directly below.',
        );
      } else {
        this.apiError.set(
          'Could not sync with the server right now. Retry saving or open WhatsApp directly.',
        );
      }
    }
  }

  private restartWithService(serviceOption: string): void {
    this.answers.set({
      service: serviceOption,
      propertyType: '',
      budget: '',
      name: '',
      phone: '',
      website: '',
    });
    this.stepIndex.set(1);
    this.textDraft.set('');
    this.inputError.set('');
    this.apiError.set('');
    this.savedWaUrl.set('');
    this.savedLeadId.set('');
    this.submissionState.set('idle');
    this.messages.set([
      { id: this.nextMessageId++, sender: 'bot', text: this.config.welcomeGreeting },
      { id: this.nextMessageId++, sender: 'bot', text: this.config.steps[0].prompt },
      { id: this.nextMessageId++, sender: 'user', text: serviceOption },
      { id: this.nextMessageId++, sender: 'bot', text: this.config.steps[1].prompt },
    ]);
  }

  private resolveServiceOption(raw: string): string | null {
    const step0Options = this.config.steps[0].options ?? [];
    if (step0Options.includes(raw)) return raw;
    const mapped = SERVICE_ALIAS_MAP[raw];
    return mapped && step0Options.includes(mapped) ? mapped : null;
  }

  private buildFallbackWaUrl(data: ChatbotAnswers): string {
    const summary = [
      `Hello ${this.site.companyName}! I'd like to book an interior design consultation in ${this.site.city}.`,
      '',
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
      `Service Needed: ${data.service}`,
      `Property Type: ${data.propertyType}`,
      `Budget: ${data.budget}`,
    ].join('\n');
    return `https://wa.me/${this.config.whatsappNumber}?text=${encodeURIComponent(summary)}`;
  }

  private scrollChatToBottom(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    queueMicrotask(() => {
      const el = this.scrollBodyRef()?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    });
  }
}
