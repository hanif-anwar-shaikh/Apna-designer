import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { SITE_CONFIG } from '../config/site.config';

export interface PageSeoMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);

  updatePageMeta(meta: PageSeoMeta): void {
    const fullTitle = meta.title.includes(SITE_CONFIG.companyName)
      ? meta.title
      : `${meta.title} | ${SITE_CONFIG.companyName} ${SITE_CONFIG.city}`;
    const canonicalUrl = `${SITE_CONFIG.siteUrl}${meta.path === '/' ? '' : meta.path}`;
    const ogImage = `${SITE_CONFIG.siteUrl}${meta.image ?? '/images/hero-emerald-living-room.jpeg'}`;

    this.titleService.setTitle(fullTitle);
    this.metaService.updateTag({ name: 'description', content: meta.description });
    this.metaService.updateTag({ property: 'og:title', content: fullTitle });
    this.metaService.updateTag({ property: 'og:description', content: meta.description });
    this.metaService.updateTag({ property: 'og:type', content: 'website' });
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });
    this.metaService.updateTag({ property: 'og:image', content: ogImage });
    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: fullTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: meta.description });
    this.metaService.updateTag({ name: 'twitter:image', content: ogImage });

    this.setCanonicalLink(canonicalUrl);
  }

  injectStudioSchema(): void {
    const existing = this.document.getElementById('apna-designer-jsonld');
    if (existing) {
      return;
    }

    const script = this.document.createElement('script');
    script.id = 'apna-designer-jsonld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'InteriorDesigner',
      name: SITE_CONFIG.companyName,
      description: SITE_CONFIG.tagline,
      url: SITE_CONFIG.siteUrl,
      logo: `${SITE_CONFIG.siteUrl}${SITE_CONFIG.logo.src}`,
      email: SITE_CONFIG.email,
      telephone: `+${SITE_CONFIG.whatsappDigits}`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: `${SITE_CONFIG.studioAddress.line1}, ${SITE_CONFIG.studioAddress.line2}`,
        addressLocality: SITE_CONFIG.city,
        addressRegion: 'MH',
        postalCode: '400013',
        addressCountry: 'IN',
      },
      areaServed: 'Mumbai',
    });
    this.document.head.appendChild(script);
  }

  private setCanonicalLink(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }
}
