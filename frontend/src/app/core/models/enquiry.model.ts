export interface ContactEnquiryPayload {
  name: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  message: string;
  website?: string;
}

export interface ContactEnquiryResponse {
  id: string;
  source: string;
  email_status: 'pending' | 'sent' | 'failed' | 'not_applicable';
  message: string;
  created_at: string;
}

export interface WhatsAppLeadPayload {
  service: string;
  property_type: string;
  budget: string;
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  website?: string;
}

export interface WhatsAppLeadResponse {
  id: string;
  source: string;
  email_status: string;
  whatsapp_summary: string;
  wa_url: string;
  created_at: string;
}
