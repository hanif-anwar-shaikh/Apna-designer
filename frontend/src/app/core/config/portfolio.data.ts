export type PortfolioCategory =
  | 'All'
  | 'Living Room'
  | 'Bedroom'
  | 'Modular Kitchen'
  | 'Turnkey Suite';

export interface ProjectImageAsset {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption: string;
}

export interface PortfolioProject {
  readonly slug: string;
  readonly title: string;
  readonly category: Exclude<PortfolioCategory, 'All'>;
  readonly location: string;
  readonly areaSqFt: string;
  readonly duration: string;
  readonly featured: boolean;
  readonly summary: string;
  readonly challenge: string;
  readonly solution: string;
  readonly materials: readonly string[];
  readonly coverImage: ProjectImageAsset;
  readonly gallery: readonly ProjectImageAsset[];
}

export interface HeroSlide {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly projectSlug: string;
  readonly ctaLabel: string;
  readonly priority: boolean;
  readonly image: ProjectImageAsset;
}

export interface BeforeAfterComparison {
  readonly title: string;
  readonly subtitle: string;
  readonly note: string;
  readonly beforeLabel: string;
  readonly afterLabel: string;
  readonly beforeImage: ProjectImageAsset;
  readonly afterImage: ProjectImageAsset;
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'worli-emerald-living',
    eyebrow: 'Worli Sea-View Residence · Living Lounge',
    title: 'Architectural Calm Woven in Velvet, Marble & Brass',
    subtitle:
      'Custom plaster wall moldings, warm perimeter cove lighting, and a deep emerald focal lounge tailored for Mumbai high-rise living.',
    projectSlug: 'worli-emerald-living',
    ctaLabel: 'Explore Living Project',
    priority: true,
    image: {
      src: '/images/hero-emerald-living-room.jpeg',
      alt: 'Luxury Mumbai living room with emerald velvet sofa, brass wall sconces, and marble coffee table',
      width: 1280,
      height: 720,
      caption: 'Worli Emerald Living Lounge — front elevation',
    },
  },
  {
    id: 'juhu-heritage-jhula',
    eyebrow: 'Juhu Apartment · Heritage Fusion Living',
    title: 'Timeless Indian Craft Meets Contemporary Light',
    subtitle:
      'A backlit floral Pooja Mandir arch, carved teakwood jhula swing, and arched fluted-glass divider balanced with warm marble flooring.',
    projectSlug: 'juhu-heritage-jhula-living',
    ctaLabel: 'View Juhu Residence',
    priority: false,
    image: {
      src: '/images/hero-heritage-jhula-pooja-living.jpeg',
      alt: 'Mumbai living room featuring backlit floral Pooja Mandir arch, carved wooden jhula swing, and ceiling medallion',
      width: 1280,
      height: 713,
      caption: 'Juhu Heritage Jhula & Pooja Lounge',
    },
  },
  {
    id: 'colaba-botanical-suite',
    eyebrow: 'Colaba Master Suite · Botanical Retreat',
    title: 'Bespoke Wardrobes & Soft Botanical Serenity',
    subtitle:
      'Floor-to-ceiling champagne wardrobes with long brushed-brass pulls paired with a custom wall-to-ceiling botanical mural.',
    projectSlug: 'colaba-botanical-master-suite',
    ctaLabel: 'View Master Suite',
    priority: false,
    image: {
      src: '/images/bedroom-botanical-hero-symmetrical.jpeg',
      alt: 'Symmetrical master bedroom with tufted fluted headboard, botanical mural, and backlit mirror niche',
      width: 1280,
      height: 720,
      caption: 'Colaba Botanical Master Suite — symmetrical view',
    },
  },
  {
    id: 'pali-hill-slate-suite',
    eyebrow: 'Pali Hill, Bandra · Slate & Oak Bedroom',
    title: 'Tailored Storage Wrapped in Slate Blue',
    subtitle:
      'Sculpted teak ceiling fan, slate-blue paneled accent wall, floating dressing vanity, and full-height loft cabinetry.',
    projectSlug: 'pali-hill-slate-blue-suite',
    ctaLabel: 'Explore Bandra Suite',
    priority: false,
    image: {
      src: '/images/hero-slate-blue-master-suite.jpeg',
      alt: 'Master bedroom featuring slate-blue paneled accent wall, floating arched-mirror vanity, and timber-slat headboard',
      width: 1280,
      height: 713,
      caption: 'Pali Hill Slate-Blue Master Suite',
    },
  },
] as const;

export const BEFORE_AFTER_COMPARISON: BeforeAfterComparison = {
  title: 'Dual Lighting Mood Visualization',
  subtitle: 'Cool Cyan Ambient Mode vs. Warm Brass & Accent Lighting',
  note: 'Interactive same-angle lighting comparison from our Bandra Stone-Marble Suite—previewing how programmable LED scenes transform room warmth before execution.',
  beforeLabel: 'Cool Cyan LED Mode',
  afterLabel: 'Warm Brass & Dual Accent',
  beforeImage: {
    src: '/images/bedroom-stone-study-cyan-led.jpeg',
    alt: 'Bandra stone-textured bedroom and study nook illuminated with cool cyan ambient LED lighting',
    width: 1280,
    height: 720,
    caption: 'Cool Cyan ambient cove and display niche lighting',
  },
  afterImage: {
    src: '/images/bedroom-stone-study-warm-duo.jpeg',
    alt: 'Bandra stone-textured bedroom and study nook illuminated with warm gold cove lighting and dual display shelf glow',
    width: 1280,
    height: 720,
    caption: 'Warm golden cove lighting with dual red/cyan shelf accents',
  },
};

export const PORTFOLIO_CATEGORIES: readonly PortfolioCategory[] = [
  'All',
  'Living Room',
  'Bedroom',
  'Modular Kitchen',
  'Turnkey Suite',
];

export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  {
    slug: 'worli-emerald-living',
    title: 'Worli Emerald Living Lounge',
    category: 'Living Room',
    location: 'Worli, South Mumbai',
    areaSqFt: '420 sq.ft',
    duration: '6 Weeks',
    featured: true,
    summary:
      'A serene high-rise living room anchored by a deep emerald velvet sofa, Parisian-inspired wall moldings with linear brass sconces, and a built-in window bay seat.',
    challenge:
      'Maximize natural daylight from the tall Mumbai skyline window while integrating concealed prayer/bar storage and a sleek marble-veined TV feature wall.',
    solution:
      'Created a crisp window-sill bench in matching cream upholstery, wrapped the passage wall in tinted bronze mirror glass, and layered warm ceiling coves with crystal lighting.',
    materials: [
      'Statuario Porcelain Slab',
      'Emerald Velvet Upholstery',
      'Brushed Brass Wall Sconces',
      'Tinted Bronze Mirror Glass',
      'Warm 3000K Recessed Coves',
    ],
    coverImage: {
      src: '/images/hero-emerald-living-room.jpeg',
      alt: 'Emerald velvet sofa facing marble oval coffee table and paneled wall sconces in Worli living room',
      width: 1280,
      height: 720,
      caption: 'Main seating elevation with molded wall panels and brass sconces',
    },
    gallery: [
      {
        src: '/images/hero-emerald-living-room.jpeg',
        alt: 'Emerald velvet sofa facing marble oval coffee table and paneled wall sconces in Worli living room',
        width: 1280,
        height: 720,
        caption: 'Front seating wall with custom brass wall sconces',
      },
      {
        src: '/images/living-emerald-bay-window.jpeg',
        alt: 'Wide living room perspective toward sheer curtains, bay seat, and floating TV console',
        width: 1280,
        height: 720,
        caption: 'Full living expanse looking toward the window bay seat',
      },
      {
        src: '/images/living-emerald-marble-wall.jpeg',
        alt: 'Living room angle highlighting full-height marble feature panel, timber doors, and bronze mirror cladding',
        width: 1280,
        height: 720,
        caption: 'Passage junction with bronze mirror panels and solid timber doors',
      },
      {
        src: '/images/living-emerald-tv-console.jpeg',
        alt: 'Media wall featuring botanical textured wallpaper, fluted timber slats, and floating matte console',
        width: 1280,
        height: 720,
        caption: 'TV wall with fluted wood accents and vertical strip lighting',
      },
    ],
  },
  {
    slug: 'colaba-botanical-master-suite',
    title: 'Colaba Botanical Master Suite',
    category: 'Bedroom',
    location: 'Colaba, South Mumbai',
    areaSqFt: '280 sq.ft',
    duration: '5 Weeks',
    featured: true,
    summary:
      'A calm ivory-and-champagne master bedroom pairing vertical upholstered fluting with a custom tropical leaf mural flowing seamlessly onto the ceiling.',
    challenge:
      'Fit generous wardrobe capacity for two without crowding the compact urban bedroom footprint or blocking morning light.',
    solution:
      'Built seamless floor-to-ceiling loft wardrobes in warm beige laminate with elongated brushed-gold handles, plus a floating walnut TV credenza to keep floors airy.',
    materials: [
      'Matte Beige Acrylic Laminate',
      'Brushed Gold Profile Handles',
      'Bespoke Botanical Wall Mural',
      'Walnut Veneer TV Ledge',
      'Tufted Linen Headboard',
    ],
    coverImage: {
      src: '/images/bedroom-botanical-hero-symmetrical.jpeg',
      alt: 'Symmetrical view of master bedroom with botanical mural wrapping wall and ceiling',
      width: 1280,
      height: 720,
      caption: 'Symmetrical bed wall with backlit vanity mirror and floral mural',
    },
    gallery: [
      {
        src: '/images/bedroom-botanical-hero-symmetrical.jpeg',
        alt: 'Symmetrical view of master bedroom with botanical mural wrapping wall and ceiling',
        width: 1280,
        height: 720,
        caption: 'Central axis showing backlit mirror niche and overhead loft units',
      },
      {
        src: '/images/bedroom-botanical-wardrobe-angle.jpeg',
        alt: 'Bedroom perspective highlighting L-shaped wardrobe storage, brass handles, and floating walnut TV shelf',
        width: 1280,
        height: 720,
        caption: 'Wardrobe elevation and trailing greenery above the media wall',
      },
      {
        src: '/images/bedroom-botanical-tv-wall.jpeg',
        alt: 'Foot-of-bed perspective facing full-height wardrobes and sunlit sheer curtains',
        width: 1280,
        height: 720,
        caption: 'Entry passage sightline toward the media console and sheer window',
      },
      {
        src: '/images/bedroom-botanical-window-view.jpeg',
        alt: 'Side angle showing full-height upholstered bed frame and continuous bedside cove lighting',
        width: 1280,
        height: 720,
        caption: 'Natural daylight wash across the upholstered bed and fluted headboard',
      },
    ],
  },
  {
    slug: 'worli-skyline-modular-kitchen',
    title: 'Worli Skyline Modular Kitchen',
    category: 'Modular Kitchen',
    location: 'Worli, Mumbai',
    areaSqFt: '135 sq.ft',
    duration: '4 Weeks',
    featured: true,
    summary:
      'A parallel high-rise modular kitchen designed around Mumbai skyline views, comparing fluted-glass and solid-walnut overhead cabinetry with metallic vs. matte hexagon tile backsplashes.',
    challenge:
      'Accommodate a double-door refrigerator, front-load washer, rolling appliance shutter, and wet/dry zones inside a compact parallel layout.',
    solution:
      'Integrated Gola handleless cream base units, burgundy granite counters, dark fluted-glass sliding pocket entry, and warm under-cabinet task lighting.',
    materials: [
      'Cream High-Gloss Acrylic Base',
      'Black Anodized Gola Profiles',
      'Fluted Glass & Smoked Oak Shutters',
      '3D Metallic Hexagon Tiles',
      'Black Tambour Rolling Shutter',
    ],
    coverImage: {
      src: '/images/kitchen-hob-fluted-gold-backsplash.jpeg',
      alt: 'Modular kitchen hob wall with fluted-glass cabinets, gold hexagonal backsplash, and Mumbai high-rise view',
      width: 1280,
      height: 1134,
      caption: 'Cooking zone with fluted-glass shutters & warm metallic backsplash',
    },
    gallery: [
      {
        src: '/images/kitchen-hob-fluted-gold-backsplash.jpeg',
        alt: 'Modular kitchen hob wall with fluted-glass cabinets, gold hexagonal backsplash, and Mumbai high-rise view',
        width: 1280,
        height: 1134,
        caption: 'Option 1: Fluted-glass upper shutters + warm gold hex tile',
      },
      {
        src: '/images/kitchen-hob-fluted-grey-backsplash.jpeg',
        alt: 'Modular kitchen hob elevation featuring matte grey hexagonal backsplash and black rolling pantry shutter',
        width: 1280,
        height: 968,
        caption: 'Option 2: Fluted-glass shutters + cool matte grey hex tile',
      },
      {
        src: '/images/kitchen-hob-solid-wood-gold.jpeg',
        alt: 'Modular kitchen hob elevation with solid dark walnut upper cabinets and gold tile backsplash',
        width: 1280,
        height: 1172,
        caption: 'Option 3: Solid dark oak cabinets + warm gold hex tile',
      },
      {
        src: '/images/kitchen-utility-fluted-gold.jpeg',
        alt: 'Opposite utility wall housing sink, integrated washing machine, and double-door refrigerator with fluted-glass cabinets',
        width: 1280,
        height: 1094,
        caption: 'Utility & fridge wall — fluted glass & golden hex backsplash',
      },
      {
        src: '/images/kitchen-utility-fluted-grey.jpeg',
        alt: 'Opposite utility wall rendered with matte grey patterned hexagonal backsplash and fluted glass cabinetry',
        width: 1280,
        height: 977,
        caption: 'Utility & fridge wall — cool matte grey hex variation',
      },
      {
        src: '/images/kitchen-utility-solid-wood-gold.jpeg',
        alt: 'Utility wall rendered with solid dark walnut upper shutters and illuminated golden backsplash',
        width: 1280,
        height: 1096,
        caption: 'Utility & fridge wall — solid dark wood cabinet variation',
      },
    ],
  },
  {
    slug: 'bandra-stone-brass-study-bedroom',
    title: 'Bandra Stone & Brass Study Suite',
    category: 'Bedroom',
    location: 'Bandra West, Mumbai',
    areaSqFt: '245 sq.ft',
    duration: '5 Weeks',
    featured: false,
    summary:
      'A multi-functional teen/guest bedroom combining travertine-textured laminates, geometric brass wall inlays, curved backlit study shelving, and programmable dual-tone LED moods.',
    challenge:
      'Fit a comfortable corner-upholstered bed, full wardrobe wall, ceiling-recessed TV, and dedicated work desk cleanly inside one narrow footprint.',
    solution:
      'Designed an organic curved overhead study shelf with hidden strip lighting, vertical display niches framing the corner bed, and black fluted accent wardrobe doors.',
    materials: [
      'Travertine-Look High-Pressure Laminate',
      'Brushed Brass T-Profile Inlays',
      'Black Fluted Wardrobe Inserts',
      'Dual RGB/Warm White LED Strips',
      'Custom Sculpted Brass Door Pulls',
    ],
    coverImage: {
      src: '/images/bedroom-stone-study-warm.jpeg',
      alt: 'Stone-marble bedroom and study nook with curved backlit shelf in warm golden lighting',
      width: 1280,
      height: 796,
      caption: 'Full elevation in warm 3000K golden LED mode',
    },
    gallery: [
      {
        src: '/images/bedroom-stone-study-warm.jpeg',
        alt: 'Stone-marble bedroom and study nook with curved backlit shelf in warm golden lighting',
        width: 1280,
        height: 796,
        caption: 'Warm golden lighting mode across curved study unit and corner bed',
      },
      {
        src: '/images/bedroom-stone-study-cyan-led.jpeg',
        alt: 'Stone-marble bedroom and study nook illuminated by cool cyan ambient LED lighting',
        width: 1280,
        height: 720,
        caption: 'Cool cyan evening lighting mode',
      },
      {
        src: '/images/bedroom-stone-study-warm-duo.jpeg',
        alt: 'Stone-marble bedroom with warm golden bed coves and dual red/cyan shelf lighting',
        width: 1280,
        height: 720,
        caption: 'Dual accent lighting scenario for study showcase',
      },
      {
        src: '/images/bedroom-stone-bed-brass-inlay.jpeg',
        alt: 'Corner upholstered bed framed by stone panels with geometric brass inlays and recessed niche',
        width: 1280,
        height: 1033,
        caption: 'Geometric brass T-inlay wall paneling behind corner bed',
      },
      {
        src: '/images/bedroom-stone-bed-cyan-led.jpeg',
        alt: 'Corner bed and brass inlay wall illuminated in cyan ambient LED lighting',
        width: 1251,
        height: 1080,
        caption: 'Under-bed plinth & niche shelf in cyan mood mode',
      },
      {
        src: '/images/bedroom-stone-wardrobe-fluted.jpeg',
        alt: 'Full wardrobe elevation with black vertical fluted panels and sculpted brass handles',
        width: 1280,
        height: 720,
        caption: 'Wardrobe wall featuring black fluted panels & brass hardware',
      },
      {
        src: '/images/bedroom-stone-tv-window-warm.jpeg',
        alt: 'View down bedroom toward ceiling-mounted TV and sunlit study corner in warm light',
        width: 1280,
        height: 820,
        caption: 'Ceiling drop TV alignment keeping window light unobstructed',
      },
      {
        src: '/images/bedroom-stone-tv-window-cyan.jpeg',
        alt: 'View down bedroom toward ceiling-mounted TV and study corner in cyan mood light',
        width: 1280,
        height: 720,
        caption: 'Nighttime cyan ambiance looking toward the window study',
      },
    ],
  },
  {
    slug: 'juhu-heritage-jhula-living',
    title: 'Juhu Heritage Jhula & Mandir Residence',
    category: 'Living Room',
    location: 'Juhu, Mumbai',
    areaSqFt: '510 sq.ft',
    duration: '7 Weeks',
    featured: true,
    summary:
      'An expressive Indian-contemporary living lounge uniting a custom scalloped floral Pooja Mandir, suspended solid-teak jhula, navy chinoiserie ceiling medallion, and arched fluted glass.',
    challenge:
      'Give the home an authentic Pooja sanctuary and family swing zone without isolating them from the main entertainment lounge.',
    solution:
      'Framed the entrance with stepped archways and turned wooden pillars, introduced sage-green fluted paneling and monochrome landscape wallpaper, and zoned the dining/passage behind arched fluted glass.',
    materials: [
      'Solid Burma Teak Jhula & Pillars',
      'Backlit Floral Acrylic Mandir Arch',
      'Arched Fluted-Glass Partition',
      'Sage Fluted Wall Panelling',
      'Monochrome Botanical Wall Mural',
    ],
    coverImage: {
      src: '/images/hero-heritage-jhula-pooja-living.jpeg',
      alt: 'Juhu living room with backlit floral Pooja Mandir arch, carved teak jhula, and sage fluted columns',
      width: 1280,
      height: 713,
      caption: 'Pooja Mandir foyer opening into the jhula lounge',
    },
    gallery: [
      {
        src: '/images/hero-heritage-jhula-pooja-living.jpeg',
        alt: 'Juhu living room with backlit floral Pooja Mandir arch, carved teak jhula, and sage fluted columns',
        width: 1280,
        height: 713,
        caption: 'Backlit floral Pooja arch and carved swing framing the lounge',
      },
      {
        src: '/images/living-heritage-fluted-partition.jpeg',
        alt: 'View across arched fluted-glass divider looking toward the ceiling medallion, jhula, and landscape mural',
        width: 1280,
        height: 762,
        caption: 'Arched fluted-glass divider creating semi-private entry zoning',
      },
      {
        src: '/images/living-heritage-forest-mural-tv.jpeg',
        alt: 'Close view of walnut media showcase, indirect floating plinth lighting, and terracotta accent chairs',
        width: 1280,
        height: 781,
        caption: 'Walnut media storage with floating cantilevered console lighting',
      },
    ],
  },
  {
    slug: 'pali-hill-slate-blue-suite',
    title: 'Pali Hill Slate-Blue Master Suite',
    category: 'Bedroom',
    location: 'Pali Hill, Bandra',
    areaSqFt: '295 sq.ft',
    duration: '5 Weeks',
    featured: false,
    summary:
      'A crisp colonial-modern bedroom anchored by deep slate-blue wainscoting, timber-slat bed railing, sculpted oak ceiling fan, and an L-shaped overhead storage wrap.',
    challenge:
      'Deliver maximum wardrobe and loft volume along two walls while keeping the dressing corner light and architectural.',
    solution:
      'Painted the feature wall and entry door in matching slate-blue, inset a rounded backlit mirror between warm limestone wardrobes, and added curved timber handles.',
    materials: [
      'Slate-Blue PU Wainscoting',
      'Warm Ivory Matte Wardrobes',
      'Sculpted Timber Ceiling Fan',
      'Rounded Backlit Vanity Mirror',
      'Houndstooth Upholstered Ottoman',
    ],
    coverImage: {
      src: '/images/hero-slate-blue-master-suite.jpeg',
      alt: 'Master suite featuring slate-blue molded accent wall, vanity niche, and timber headboard screen',
      width: 1280,
      height: 713,
      caption: 'Slate-blue paneling paired with floating dresser & full-wall wardrobes',
    },
    gallery: [
      {
        src: '/images/hero-slate-blue-master-suite.jpeg',
        alt: 'Master suite featuring slate-blue molded accent wall, vanity niche, and timber headboard screen',
        width: 1280,
        height: 713,
        caption: 'Wide composition showing bed screen, wardrobes, and slate accent wall',
      },
      {
        src: '/images/bedroom-slate-blue-window-view.jpeg',
        alt: 'Straight perspective looking down the bedroom toward floor-to-ceiling window and botanical wallpaper',
        width: 1280,
        height: 740,
        caption: 'Window axis highlighting botanical leaf panels and oak fan',
      },
      {
        src: '/images/bedroom-slate-blue-wardrobe-loft.jpeg',
        alt: 'Reverse angle revealing full L-shaped loft cabinetry, rounded bronze wardrobe pulls, and dark walnut entry door',
        width: 1280,
        height: 847,
        caption: 'Continuous overhead loft cabinetry maximizing Mumbai apartment storage',
      },
    ],
  },
  {
    slug: 'powai-blush-convertible-lounge',
    title: 'Powai Blush Lounge & Dressing Suite',
    category: 'Turnkey Suite',
    location: 'Powai, Mumbai',
    areaSqFt: '340 sq.ft',
    duration: '6 Weeks',
    featured: false,
    summary:
      'A flexible open-plan convertible lounge and walk-in dressing suite anchored by a dusty-rose daybed sofa, illuminated tall glass display vitrine, and botanical dressing wall.',
    challenge:
      'Create a multi-use studio zone that works equally well as a private lounge, guest bedroom, and curated wardrobe/display showcase.',
    solution:
      'Installed rounded-corner taupe loft cabinets over an illuminated botanical line-art hanging wall, paired with a full-height tinted glass showcase and curved cove lighting.',
    materials: [
      'Dusty-Rose Boucle Daybed',
      'Illuminated Glass Vitrine Shelving',
      'Botanical Line-Art Wall Panel',
      'Curved Taupe Overhead Joinery',
      'Gold-Veined Marble Flooring',
    ],
    coverImage: {
      src: '/images/lounge-blush-sofa-glass-showcase.jpeg',
      alt: 'Convertible lounge with dusty-rose sofa, illuminated full-height glass display, and warm table lamp niche',
      width: 1280,
      height: 713,
      caption: 'Lounging configuration with floor-to-ceiling illuminated vitrine',
    },
    gallery: [
      {
        src: '/images/lounge-blush-sofa-glass-showcase.jpeg',
        alt: 'Convertible lounge with dusty-rose sofa, illuminated full-height glass display, and warm table lamp niche',
        width: 1280,
        height: 713,
        caption: 'Daytime sofa mode beside full-height glass curio shelves',
      },
      {
        src: '/images/dressing-botanical-daybed-suite.jpeg',
        alt: 'Convertible daybed extended in front of botanical line-art wall with backlit hanging rail and taupe upper cabinets',
        width: 1280,
        height: 713,
        caption: 'Pull-out daybed mode beside backlit wardrobe prep wall',
      },
      {
        src: '/images/lounge-blush-daybed-window.jpeg',
        alt: 'View from window side across extended blush daybed and warm cove ceiling',
        width: 1280,
        height: 699,
        caption: 'Sightline across the suite toward the curved cove ceiling',
      },
    ],
  },
] as const;
