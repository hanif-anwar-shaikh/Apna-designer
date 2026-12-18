import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { SITE_CONFIG } from '../config/site.config';
import {
  ContactEnquiryPayload,
  ContactEnquiryResponse,
  WhatsAppLeadPayload,
  WhatsAppLeadResponse,
} from '../models/enquiry.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = SITE_CONFIG.apiBaseUrl;

  submitContactEnquiry(payload: ContactEnquiryPayload): Observable<ContactEnquiryResponse> {
    return this.http.post<ContactEnquiryResponse>(`${this.baseUrl}/enquiries`, payload);
  }

  submitWhatsAppLead(payload: WhatsAppLeadPayload): Observable<WhatsAppLeadResponse> {
    return this.http.post<WhatsAppLeadResponse>(`${this.baseUrl}/leads/whatsapp`, payload);
  }
}
