import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ChatbotStateService } from '../../../core/services/chatbot-state.service';
import { WhatsappChatbotComponent } from './whatsapp-chatbot';

describe('WhatsappChatbotComponent (Guided Flow + API)', () => {
  let httpMock: HttpTestingController;
  let chatbotState: ChatbotStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsappChatbotComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    chatbotState = TestBed.inject(ChatbotStateService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('completes the 5-step guided flow, saves lead to API, and displays wa.me link', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const fixture = TestBed.createComponent(WhatsappChatbotComponent);
    const component = fixture.componentInstance as any;

    chatbotState.open();
    fixture.detectChanges();

    // Step 1: Service quick reply
    component.selectQuickReply('Modular Kitchen');
    fixture.detectChanges();

    // Step 2: Property type quick reply
    component.selectQuickReply('3 BHK Apartment');
    fixture.detectChanges();

    // Step 3: Budget quick reply
    component.selectQuickReply('₹12L – ₹25 Lakhs');
    fixture.detectChanges();

    // Step 4: Name input
    component.textDraft.set('Neha Desai');
    component.submitTextStep(new Event('submit'));
    fixture.detectChanges();

    // Step 5: Phone input -> triggers API POST
    component.textDraft.set('9820055443');
    component.submitTextStep(new Event('submit'));
    await Promise.resolve();

    const req = httpMock.expectOne('/api/v1/leads/whatsapp');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      service: 'Modular Kitchen',
      property_type: '3 BHK Apartment',
      budget: '₹12L – ₹25 Lakhs',
      name: 'Neha Desai',
      phone: '9820055443',
      website: '',
    });

    const waUrl = 'https://wa.me/918652871374?text=Hello%20Apna%20designer';
    req.flush({
      id: 'aaaa1111-bbbb-2222-cccc-333333333333',
      source: 'whatsapp_chatbot',
      email_status: 'pending',
      whatsapp_summary: 'Summary text',
      wa_url: waUrl,
      created_at: '2026-12-18T08:05:00Z',
    });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(openSpy).toHaveBeenCalledWith(waUrl, '_blank', 'noopener,noreferrer');
    const launchAnchor = fixture.nativeElement.querySelector('a.wa-launch-btn') as HTMLAnchorElement;
    expect(launchAnchor.getAttribute('href')).toBe(waUrl);

    openSpy.mockRestore();
  });

  it('provides fallback wa.me link if saving lead to API fails', async () => {
    const fixture = TestBed.createComponent(WhatsappChatbotComponent);
    const component = fixture.componentInstance as any;

    chatbotState.open('Bedroom');
    fixture.detectChanges();

    // Preselected 'Bedroom' resolves to 'Bedroom Design' and skips Step 1 -> now at Step 2
    expect(component.answers().service).toBe('Bedroom Design');
    expect(component.stepIndex()).toBe(1);

    component.selectQuickReply('2 BHK Apartment');
    component.selectQuickReply('₹5L – ₹12 Lakhs');
    component.textDraft.set('Riya Verma');
    component.submitTextStep(new Event('submit'));
    component.textDraft.set('9819911223');
    component.submitTextStep(new Event('submit'));
    await Promise.resolve();

    const req = httpMock.expectOne('/api/v1/leads/whatsapp');
    req.flush({ detail: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });

    await fixture.whenStable();
    fixture.detectChanges();

    const errCard = fixture.nativeElement.querySelector('.wa-result-card--err') as HTMLElement;
    expect(errCard.textContent).toContain('Sync Delayed');
    const fallbackLink = fixture.nativeElement.querySelector('a.wa-launch-btn') as HTMLAnchorElement;
    expect(fallbackLink.getAttribute('href')).toContain('https://wa.me/918652871374?text=');
  });
});
