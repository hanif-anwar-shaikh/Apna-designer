import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ContactComponent } from './contact';

describe('ContactComponent (Signal Forms + API)', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('prevents API call when required Signal Form fields are invalid', async () => {
    const fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    httpMock.expectNone('/api/v1/enquiries');
    const errors = fixture.nativeElement.querySelectorAll('.field-errors');
    expect(errors.length).toBeGreaterThan(0);
  });

  it('submits valid enquiry to FastAPI and displays reference ID', async () => {
    const fixture = TestBed.createComponent(ContactComponent);
    const component = fixture.componentInstance as any;
    fixture.detectChanges();

    component.model.set({
      name: 'Meera Joshi',
      email: 'meera@example.com',
      phone: '+91 98200 11223',
      service: 'Modular Kitchen',
      budget: '₹12L – ₹25 Lakhs',
      message: 'Need a turnkey parallel modular kitchen for our Worli home.',
      website: '',
    });
    fixture.detectChanges();

    const submitPromise = component.onSubmit(new Event('submit'));
    await Promise.resolve();

    const req = httpMock.expectOne('/api/v1/enquiries');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.name).toBe('Meera Joshi');

    req.flush({
      id: '11111111-2222-3333-4444-555555555555',
      source: 'contact_form',
      email_status: 'pending',
      message: 'Thank you! Your enquiry has been saved.',
      created_at: '2026-12-18T08:00:00Z',
    });

    await submitPromise;
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Enquiry Received');
    expect(text).toContain('11111111-2222-3333-4444-555555555555');
  });

  it('shows rate-limit error banner without losing input when API returns 429', async () => {
    const fixture = TestBed.createComponent(ContactComponent);
    const component = fixture.componentInstance as any;
    fixture.detectChanges();

    component.model.set({
      name: 'Arjun Kapoor',
      email: 'arjun@example.com',
      phone: '9820012345',
      service: 'Living Room Design',
      budget: '₹5L – ₹12 Lakhs',
      message: 'Looking for custom wall molding and cove ceiling in Bandra.',
      website: '',
    });

    const submitPromise = component.onSubmit(new Event('submit'));
    await Promise.resolve();

    const req = httpMock.expectOne('/api/v1/enquiries');
    req.flush({ detail: 'Too many requests' }, { status: 429, statusText: 'Too Many Requests' });

    await submitPromise;
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('.alert-error') as HTMLElement;
    expect(alert.textContent).toContain('Too many requests');
    expect(component.model().name).toBe('Arjun Kapoor');
  });
});
