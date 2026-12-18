export interface NavLinkItem {
  readonly label: string;
  readonly path: string;
  readonly exact?: boolean;
}

export interface StatCounterItem {
  readonly value: number;
  readonly suffix: string;
  readonly label: string;
  readonly detail: string;
}

export interface ProcessStepItem {
  readonly stepNumber: string;
  readonly title: string;
  readonly timeline: string;
  readonly summary: string;
}

export interface TestimonialItem {
  readonly clientName: string;
  readonly neighborhood: string;
  readonly projectScope: string;
  readonly quote: string;
  readonly rating: number;
}

export interface SocialProfileItem {
  readonly platform: 'whatsapp' | 'instagram' | 'facebook' | 'linkedin' | 'youtube';
  readonly label: string;
  readonly url: string;
}

export const SITE_CONFIG = {
  companyName: 'Apna designer',
  tagline: 'Bespoke Mumbai Interiors & Turnkey Craft',
  city: 'Mumbai',
  siteUrl: 'https://apnadesigner.in',
  apiBaseUrl: '/api/v1',
  whatsappNumberRaw: '91 8652871374',
  whatsappDigits: '918652871374',
  whatsappDisplay: '+91 86528 71374',
  email: 'apnadesigner247@gmail.com',
  logo: {
    src: '/images/apna-designer-logo.jpg',
    alt: 'Apna designer Mumbai interior design studio logo',
    width: 1254,
    height: 1254,
  },
  studioAddress: {
    line1: 'Studio 402, Trade World B-Wing, Kamala Mills Compound',
    line2: 'Lower Parel West, Mumbai, Maharashtra 400013',
    landmark: 'By prior appointment · Pan-Mumbai & Navi Mumbai site visits',
    mapEmbedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=72.8165%2C18.9935%2C72.8385%2C19.0105&layer=mapnik&marker=19.0020%2C72.8275',
    mapDirectionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Kamala+Mills+Lower+Parel+Mumbai+400013',
  },
  businessHours: [
    { days: 'Monday – Saturday', hours: '10:00 AM – 7:30 PM IST' },
    { days: 'Sunday', hours: 'Site Visits & Consultations by Appointment' },
  ],
  navLinks: [
    { label: 'Home', path: '/', exact: true },
    { label: 'About', path: '/about' },
    { label: 'Services', path: '/services' },
    { label: 'Portfolio', path: '/portfolio' },
    { label: 'Contact', path: '/contact' },
  ] as readonly NavLinkItem[],
  socialProfiles: [
    {
      platform: 'whatsapp',
      label: 'WhatsApp Consultation',
      url: 'https://wa.me/918652871374',
    },
    {
      platform: 'instagram',
      label: 'Instagram',
      url: 'https://instagram.com',
    },
    {
      platform: 'facebook',
      label: 'Facebook',
      url: 'https://facebook.com',
    },
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      url: 'https://linkedin.com',
    },
    {
      platform: 'youtube',
      label: 'YouTube',
      url: 'https://youtube.com',
    },
  ] as readonly SocialProfileItem[],
  stats: [
    {
      value: 140,
      suffix: '+',
      label: 'Mumbai Spaces Delivered',
      detail: 'Across Worli, Bandra, Juhu, Pali Hill & Powai',
    },
    {
      value: 12,
      suffix: ' Yrs',
      label: 'Studio Craftsmanship',
      detail: 'End-to-end civil, MEP, modular & bespoke joinery',
    },
    {
      value: 45,
      suffix: ' Days',
      label: 'Modular Handover',
      detail: 'Factory-finished kitchens & wardrobes on schedule',
    },
    {
      value: 98,
      suffix: '%',
      label: 'On-Time Completion',
      detail: 'Milestone-tracked budgets with zero surprise costs',
    },
  ] as readonly StatCounterItem[],
  processSteps: [
    {
      stepNumber: '01',
      title: 'Discovery & Site Audit',
      timeline: 'Week 1',
      summary:
        'Detailed laser measurement, lifestyle brief, structural plumbing/electrical checks, and transparent budget mapping at your Mumbai site.',
    },
    {
      stepNumber: '02',
      title: '3D Spatial Concepts & Moodboards',
      timeline: 'Weeks 2–3',
      summary:
        'Photorealistic 3D views across daylight and evening LED lighting scenes, paired with physical veneer, stone, and fluted glass samples.',
    },
    {
      stepNumber: '03',
      title: 'Factory Joinery & Civil Execution',
      timeline: 'Weeks 4–9',
      summary:
        'Precision CNC modular kitchens and wardrobes fabricated off-site while false ceiling, cove lighting, tiling, and brass inlays progress on-site.',
    },
    {
      stepNumber: '04',
      title: 'Styling, Snag Check & Handover',
      timeline: 'Week 10',
      summary:
        'Upholstery placement, hardware alignment, 72-point lighting & carpentry inspection, and warranty handover ready to move in.',
    },
  ] as readonly ProcessStepItem[],
  testimonials: [
    {
      clientName: 'Rohan & Meera Kulkarni',
      neighborhood: 'Worli Sea Face · 3 BHK Turnkey',
      projectScope: 'Living Room, Botanical Suite & Modular Kitchen',
      quote:
        'Every millimeter of our modular kitchen and brass-trimmed wardrobes matched the 3D visualizations Apna designer showed us before demolition even began.',
      rating: 5,
    },
    {
      clientName: 'Dr. Kavita Deshmukh',
      neighborhood: 'Juhu · Heritage Apartment',
      projectScope: 'Pooja Mandir Living & Wooden Jhula Lounge',
      quote:
        'Blending a traditional carved jhula and backlit floral mandir arch with fluted glass dividers gave our home warmth without feeling dated.',
      rating: 5,
    },
    {
      clientName: 'Siddharth & Nidhi Parekh',
      neighborhood: 'Pali Hill, Bandra · Master Suite Renovation',
      projectScope: 'Slate Wainscot Bedroom & Stone Study Suite',
      quote:
        'Their site supervisors handled building permissions, cove lighting drivers, and clean handover right on our move-in date.',
      rating: 5,
    },
  ] as readonly TestimonialItem[],
  budgetOptions: [
    'Under ₹5 Lakhs',
    '₹5L – ₹12 Lakhs',
    '₹12L – ₹25 Lakhs',
    '₹25L – ₹50 Lakhs',
    '₹50 Lakhs+',
    'Not Decided Yet',
  ] as readonly string[],
  serviceOptions: [
    'Residential Full Home',
    'Modular Kitchen',
    'Bedroom Design',
    'Living Room Design',
    'Commercial Interiors',
    'Office Interiors',
  ] as readonly string[],
} as const;
