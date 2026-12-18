import { ProjectImageAsset } from './portfolio.data';

export type ServiceSlug =
  | 'residential'
  | 'commercial'
  | 'modular-kitchen'
  | 'bedroom'
  | 'living-room'
  | 'office';

export interface ServiceItem {
  readonly slug: ServiceSlug;
  readonly title: string;
  readonly shortLabel: string;
  readonly tagline: string;
  readonly description: string;
  readonly startingTimeline: string;
  readonly deliverables: readonly string[];
  readonly iconName: 'home' | 'building' | 'kitchen' | 'bedroom' | 'living' | 'office';
  readonly hasPhoto: boolean;
  readonly photoMissingNote?: string;
  readonly image?: ProjectImageAsset;
  readonly portfolioFilter?: string;
}

export const SERVICES_LIST: readonly ServiceItem[] = [
  {
    slug: 'residential',
    title: 'Full Home Residential Interiors',
    shortLabel: 'Residential',
    tagline: 'End-to-end 2 BHK, 3 BHK & penthouse transformations across Mumbai.',
    description:
      'Complete turnkey architectural planning, civil modifications, false ceilings, electrical layouts, bespoke carpentry, and curated soft furnishings under a single studio contract.',
    startingTimeline: '8–12 Weeks Turnkey',
    deliverables: [
      '2D Furniture & MEP Working Drawings',
      'Photorealistic 3D Interior Visualizations',
      'Custom Carpentry & Veneer Finishing',
      'Site Supervision & Quality Snag Checks',
    ],
    iconName: 'home',
    hasPhoto: true,
    portfolioFilter: 'All',
    image: {
      src: '/images/hero-heritage-jhula-pooja-living.jpeg',
      alt: 'Full home residential interior in Mumbai with carved wooden jhula, backlit Pooja Mandir arch, and living lounge',
      width: 1280,
      height: 713,
      caption: 'Juhu Turnkey Residence',
    },
  },
  {
    slug: 'modular-kitchen',
    title: 'Modular Kitchens & Utility Zones',
    shortLabel: 'Modular Kitchen',
    tagline: 'Moisture-resistant, ergonomic Mumbai kitchens engineered for heavy Indian cooking.',
    description:
      'BWP marine-ply carcasses, German soft-close hardware, fluted-glass upper units, black Gola profiles, rolling appliance shutters, and backlit stone backsplashes.',
    startingTimeline: '4–5 Weeks Handover',
    deliverables: [
      'BWP Grade Plywood & HDHMR Shutters',
      'Quartz / Granite Countertop & Dado Work',
      'Corner Carousels & Tall Pantry Units',
      'Concealed Chimney & Utility Plumbing Integration',
    ],
    iconName: 'kitchen',
    hasPhoto: true,
    portfolioFilter: 'Modular Kitchen',
    image: {
      src: '/images/kitchen-hob-fluted-gold-backsplash.jpeg',
      alt: 'Modern Mumbai modular kitchen featuring fluted glass cabinets, dark stone countertop, and golden hexagon tile',
      width: 1280,
      height: 1134,
      caption: 'Worli Skyline Modular Kitchen',
    },
  },
  {
    slug: 'bedroom',
    title: 'Master & Guest Bedroom Suites',
    shortLabel: 'Bedroom',
    tagline: 'Restful sanctuaries combining floor-to-ceiling loft wardrobes and layered mood lighting.',
    description:
      'Hydraulic storage beds, upholstered headboards, botanical or travertine wall treatments, integrated study/dressing corners, and warm-to-cool evening lighting scenes.',
    startingTimeline: '4–6 Weeks',
    deliverables: [
      'Floor-to-Ceiling Wardrobes with Loft Units',
      'Custom Upholstered Headboard & Bed Frame',
      'Integrated Vanity Mirror & Study Units',
      'Layered Cove & Reading Sconce Lighting',
    ],
    iconName: 'bedroom',
    hasPhoto: true,
    portfolioFilter: 'Bedroom',
    image: {
      src: '/images/bedroom-botanical-hero-symmetrical.jpeg',
      alt: 'Master bedroom suite with tufted headboard, custom botanical wall mural, and champagne brass wardrobe handles',
      width: 1280,
      height: 720,
      caption: 'Colaba Botanical Master Suite',
    },
  },
  {
    slug: 'living-room',
    title: 'Living Rooms, Foyers & Pooja Corners',
    shortLabel: 'Living Room',
    tagline: 'Statement lounges built for hosting family, displaying art, and maximizing Mumbai views.',
    description:
      'Tailored TV media walls, wainscoting moldings, fluted-glass room dividers, upholstered bay-window seating, and serene custom Pooja Mandir niches.',
    startingTimeline: '4–6 Weeks',
    deliverables: [
      'Media & Entertainment Feature Walls',
      'Custom Sofa, Bay Seating & Accent Chairs',
      'Pooja Mandir & Decorative Arch Partitions',
      'Chandelier, Sconce & Dimmer Lighting Setup',
    ],
    iconName: 'living',
    hasPhoto: true,
    portfolioFilter: 'Living Room',
    image: {
      src: '/images/hero-emerald-living-room.jpeg',
      alt: 'Living room with emerald velvet sofa, classic wall moldings, brass sconces, and oval marble coffee table',
      width: 1280,
      height: 720,
      caption: 'Worli Emerald Living Lounge',
    },
  },
  {
    slug: 'commercial',
    title: 'Commercial Showrooms & Retail Spaces',
    shortLabel: 'Commercial',
    tagline: 'High-impact customer environments for boutiques, clinics, salons, and hospitality.',
    description:
      'Strategic footfall zoning, acoustic ceiling systems, brand-aligned facade & lighting design, durable commercial flooring, and compliant HVAC/fire coordination.',
    startingTimeline: '6–10 Weeks',
    deliverables: [
      'Customer Flow & Display Merchandising Layout',
      'Custom Reception & Cash-Counter Millwork',
      'Accent Track & High-CRI Product Lighting',
      'Durable Commercial Grade Finishes & Signage',
    ],
    iconName: 'building',
    hasPhoto: false,
    photoMissingNote: 'Commercial portfolio photography available during studio consultation.',
  },
  {
    slug: 'office',
    title: 'Corporate Offices & Executive Cabins',
    shortLabel: 'Office',
    tagline: 'Productive acoustic workspaces, boardrooms, and founder cabins built for growing teams.',
    description:
      'Space-efficient workstation planning, glass-partitioned meeting rooms, concealed LAN/power raceways, ergonomic seating, and acoustic paneling.',
    startingTimeline: '5–8 Weeks',
    deliverables: [
      'Workstation Density & Conference Room Zoning',
      'Acoustic Fluted Wall & Ceiling Baffles',
      'Executive Cabin & Reception Branding Wall',
      'Data, UPS & Linear Workstation Lighting Grid',
    ],
    iconName: 'office',
    hasPhoto: false,
    photoMissingNote: 'Office case-study deck presented during discovery call.',
  },
] as const;
