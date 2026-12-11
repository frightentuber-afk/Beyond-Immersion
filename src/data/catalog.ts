export type PageId = 'retail' | 'bulk' | 'custom' | 'account';

export type RetailCategoryId = 'all' | 'hoodie' | 'sweatshirt';
export type BulkCategoryId = 'all' | 'winter' | 'essentials';

export type GsmWeight = 280 | 350 | 400;

export type GarmentSize = 'S' | 'M' | 'L' | 'XL' | '2XL';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface RetailProduct {
  id: string;
  kind: 'retail';
  name: string;
  characterSeries: string;
  garmentType: 'hoodie' | 'sweatshirt';
  garmentLabel: 'Hoodie' | 'Sweatshirt';
  description: string;
  image: string;
  price: 50;
  freeShipping: true;
  gsm: 400;
  sizes: GarmentSize[];
  colors: ProductColor[];
  tag?: string;
}

export interface BulkProduct {
  id: string;
  kind: 'bulk';
  name: string;
  category: Exclude<BulkCategoryId, 'all'>;
  categoryLabel: string;
  subCategory: string;
  description: string;
  features: string[];
  image: string;
  imageClass?: string;
  minPrice: number;
  maxPrice: number;
  gsmOptions: GsmWeight[];
  sizes: GarmentSize[];
  colors: ProductColor[];
  tag?: string;
}

export type StoreProduct = RetailProduct | BulkProduct;

export const HERO_IMAGE = '/src/assets/images/hero_beyond_immersion_1797013591943.jpg';

export const RETAIL_COLORS: ProductColor[] = [
  { name: 'Black', hex: '#141413' },
  { name: 'Navy', hex: '#182848' },
  { name: 'Cream', hex: '#EDE4D3' },
  { name: 'White', hex: '#FAF9F6' },
];

export const RETAIL_CATEGORY_TABS: { id: RetailCategoryId; label: string }[] = [
  { id: 'all', label: 'All Anime Drops' },
  { id: 'hoodie', label: 'Hoodies' },
  { id: 'sweatshirt', label: 'Sweatshirts' },
];

export const BULK_CATEGORY_TABS: { id: BulkCategoryId; label: string }[] = [
  { id: 'all', label: 'All Bulk Pieces' },
  { id: 'winter', label: 'Winter Apparel' },
  { id: 'essentials', label: 'Go-to Outfit' },
];

export const GSM_DESCRIPTIONS: Record<GsmWeight, { title: string; summary: string }> = {
  280: {
    title: '280 GSM',
    summary: 'Lightweight breathable fleece for transitional weather and layering.',
  },
  350: {
    title: '350 GSM',
    summary: 'Balanced everyday weight with structured drape and soft interior.',
  },
  400: {
    title: '400 GSM',
    summary: 'Heavyweight winter warmth with dense double-needle construction.',
  },
};

const CORE_COLORS: ProductColor[] = [
  { name: 'Obsidian Black', hex: '#141413' },
  { name: 'Heather Ash', hex: '#9CA3AF' },
  { name: 'Slate Navy', hex: '#1E3A5F' },
  { name: 'Warm Camel', hex: '#B0895A' },
  { name: 'Bone White', hex: '#EDEAE2' },
];

const APPAREL_SIZES: GarmentSize[] = ['S', 'M', 'L', 'XL', '2XL'];

const IMG_ANIME_RONIN = '/src/assets/images/anime_hoodie_ronin_duo_1797014167739.jpg';
const IMG_ANIME_KITSUNE = '/src/assets/images/anime_hoodie_kitsune_duo_1797014168410.jpg';
const IMG_ANIME_MECHA = '/src/assets/images/anime_sweatshirt_mecha_duo_1797014168910.jpg';
const IMG_ANIME_SHINOBI = '/src/assets/images/anime_hoodie_eclipse_duo_1797014168758.jpg';
const IMG_ANIME_DRIFTER = '/src/assets/images/anime_sweatshirt_drifter_duo_1797014172196.jpg';
const IMG_ANIME_ASTRAL = '/src/assets/images/anime_sweatshirt_astral_duo_1797014169686.jpg';

export const RETAIL_PRODUCTS: RetailProduct[] = [
  {
    id: 'retail-shadow-ronin-hoodie',
    kind: 'retail',
    name: 'Shadow Ronin Anime Hoodie',
    characterSeries: 'Cyber Ronin Arc',
    garmentType: 'hoodie',
    garmentLabel: 'Hoodie',
    description:
      '400 GSM heavyweight fleece hoodie featuring high-definition silver and neon-crimson Shadow Ronin chest artwork. Includes free worldwide shipping.',
    image: IMG_ANIME_RONIN,
    price: 50,
    freeShipping: true,
    gsm: 400,
    sizes: APPAREL_SIZES,
    colors: RETAIL_COLORS,
    tag: 'Free Shipping',
  },
  {
    id: 'retail-crimson-kitsune-hoodie',
    kind: 'retail',
    name: 'Crimson Kitsune Anime Hoodie',
    characterSeries: 'Spirit Mask Series',
    garmentType: 'hoodie',
    garmentLabel: 'Hoodie',
    description:
      'Heavyweight cotton-poly pullover hoodie printed with intricate Kitsune spirit mask linework in metallic silver and crimson ink. Free shipping included.',
    image: IMG_ANIME_KITSUNE,
    price: 50,
    freeShipping: true,
    gsm: 400,
    sizes: APPAREL_SIZES,
    colors: RETAIL_COLORS,
    tag: 'Free Shipping',
  },
  {
    id: 'retail-eclipse-shinobi-hoodie',
    kind: 'retail',
    name: 'Eclipse Shinobi Anime Hoodie',
    characterSeries: 'Blood Moon Chronicles',
    garmentType: 'hoodie',
    garmentLabel: 'Hoodie',
    description:
      'Boxy drop-shoulder hoodie accented with ink-wash shinobi character art and a crimson eclipse crest. Pre-shrunk 400 GSM fleece with free shipping.',
    image: IMG_ANIME_SHINOBI,
    price: 50,
    freeShipping: true,
    gsm: 400,
    sizes: APPAREL_SIZES,
    colors: RETAIL_COLORS,
    tag: 'Free Shipping',
  },
  {
    id: 'retail-mecha-unit-sweatshirt',
    kind: 'retail',
    name: 'Mecha Unit 09 Anime Sweatshirt',
    characterSeries: 'Orbital Frame Division',
    garmentType: 'sweatshirt',
    garmentLabel: 'Sweatshirt',
    description:
      'Structured heavyweight crewneck sweatshirt displaying a monochrome and neon-red Mecha Pilot cockpit panel print. Ships free directly to your door.',
    image: IMG_ANIME_MECHA,
    price: 50,
    freeShipping: true,
    gsm: 400,
    sizes: APPAREL_SIZES,
    colors: RETAIL_COLORS,
    tag: 'Free Shipping',
  },
  {
    id: 'retail-tokyo-drifter-sweatshirt',
    kind: 'retail',
    name: 'Tokyo Drifter Anime Sweatshirt',
    characterSeries: 'Midnight Touge Edition',
    garmentType: 'sweatshirt',
    garmentLabel: 'Sweatshirt',
    description:
      'Heavyweight brushed crewneck featuring retro anime street-racer artwork in crisp silver and neon red linework with thick 2x2 ribbed cuffs. Free shipping.',
    image: IMG_ANIME_DRIFTER,
    price: 50,
    freeShipping: true,
    gsm: 400,
    sizes: APPAREL_SIZES,
    colors: RETAIL_COLORS,
    tag: 'Free Shipping',
  },
  {
    id: 'retail-astral-blade-sweatshirt',
    kind: 'retail',
    name: 'Astral Blade Anime Sweatshirt',
    characterSeries: 'Katana Vanguard Arc',
    garmentType: 'sweatshirt',
    garmentLabel: 'Sweatshirt',
    description:
      'Tailored heavyweight crewneck printed with a silver-and-crimson Astral Swordswoman crest, engineered for warmth and everyday durability. Free shipping.',
    image: IMG_ANIME_ASTRAL,
    price: 50,
    freeShipping: true,
    gsm: 400,
    sizes: APPAREL_SIZES,
    colors: RETAIL_COLORS,
    tag: 'Free Shipping',
  },
];

const IMG_HOODIES = '/src/assets/images/cat_hoodies_heavyweight_1797013592901.jpg';
const IMG_SWEATSHIRTS = '/src/assets/images/cat_sweatshirts_knit_1797013592803.jpg';
const IMG_WINTER_SETS = '/src/assets/images/cat_winter_sets_1797013593223.jpg';
const IMG_TEES = '/src/assets/images/cat_tees_polo_1797013594852.jpg';

export const BULK_PRODUCTS: BulkProduct[] = [
  {
    id: 'heavyweight-oversized-hoodie',
    kind: 'bulk',
    name: 'Heavy Weight Oversized Hoodie',
    category: 'winter',
    categoryLabel: 'Winter Apparel',
    subCategory: 'Hoodies',
    description:
      'Relaxed drop-shoulder silhouette crafted from a dense cotton-poly fleece with reinforced double-needle seams and structured double-lined hood.',
    features: [
      'High-cotton brushed fleece interior',
      'Dropped shoulder architectural drape',
      'Reinforced kangaroo pocket & ribbing',
    ],
    image: IMG_HOODIES,
    minPrice: 10,
    maxPrice: 14,
    gsmOptions: [280, 350, 400],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
    tag: 'Signature',
  },
  {
    id: 'heavy-zip-up-hoodie',
    kind: 'bulk',
    name: 'Heavy Weight Zip-Up Hoodie',
    category: 'winter',
    categoryLabel: 'Winter Apparel',
    subCategory: 'Hoodies',
    description:
      'Full-length brushed metal zipper closure in heavyweight fleece with split kangaroo pockets, tailored rib cuffs, and structured double-layer hood.',
    features: [
      'Heavy-gauge smooth metal zip',
      'Structured double-layer hood',
      'Custom-ready clean back panel',
    ],
    image: IMG_HOODIES,
    imageClass: 'object-right scale-[1.15]',
    minPrice: 10,
    maxPrice: 15,
    gsmOptions: [280, 350, 400],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
  },
  {
    id: 'heavyweight-oversized-sweatshirt',
    kind: 'bulk',
    name: 'Heavy Weight Oversized Sweatshirt',
    category: 'winter',
    categoryLabel: 'Winter Apparel',
    subCategory: 'Sweatshirts',
    description:
      'Boxy crewneck sweatshirt featuring thick 2x2 ribbed collar, cuffs, and waistband for a structured silhouette that holds its shape.',
    features: [
      'Clean no-hood minimalist profile',
      'Dense 2x2 ribbed collar trim',
      'Available in 280, 350 & 400 GSM',
    ],
    image: IMG_SWEATSHIRTS,
    imageClass: 'object-left scale-[1.15]',
    minPrice: 10,
    maxPrice: 14,
    gsmOptions: [280, 350, 400],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
    tag: 'Bestseller',
  },
  {
    id: 'mock-turtleneck-sweatshirt',
    kind: 'bulk',
    name: 'Mock Turtle Neck Sweatshirt',
    category: 'winter',
    categoryLabel: 'Winter Apparel',
    subCategory: 'Sweatshirts',
    description:
      'Elevated high-collar crewneck designed for refined cold-weather layering with soft interior fleece and clean architectural seams.',
    features: [
      'Structured ribbed mock collar',
      'Soft skin-friendly cotton face',
      'Ideal for minimalist layering',
    ],
    image: IMG_SWEATSHIRTS,
    imageClass: 'object-right scale-[1.15]',
    minPrice: 10,
    maxPrice: 14,
    gsmOptions: [280, 350, 400],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
  },
  {
    id: 'premium-standard-sweatsuit',
    kind: 'bulk',
    name: 'Premium Standard Sweat-Suit Set',
    category: 'winter',
    categoryLabel: 'Winter Apparel',
    subCategory: 'Sets & Bottoms',
    description:
      'Coordinated two-piece heavyweight fleece crewneck and relaxed jogger set engineered for matching tone, zero-shrinkage fit, and cold-weather endurance.',
    features: [
      'Matched dye-lot top & sweatpants',
      'Elasticated drawcord waist',
      'Reinforced deep side pockets',
    ],
    image: IMG_WINTER_SETS,
    minPrice: 16,
    maxPrice: 24,
    gsmOptions: [280, 350, 400],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
    tag: '2-Piece Set',
  },
  {
    id: 'heavyweight-oversized-sweatpants',
    kind: 'bulk',
    name: 'Heavy Weight Oversized Sweatpants',
    category: 'winter',
    categoryLabel: 'Winter Apparel',
    subCategory: 'Sets & Bottoms',
    description:
      'Relaxed fleece sweatpants built with an internal cotton drawcord, deep welt pockets, and reinforced gusset stitching.',
    features: [
      'Relaxed wide-leg or cuffed drape',
      'Heavy brushed interior warmth',
      'Double-stitched pocket entries',
    ],
    image: IMG_WINTER_SETS,
    imageClass: 'object-bottom scale-[1.18]',
    minPrice: 8,
    maxPrice: 10,
    gsmOptions: [280, 350, 400],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
  },
  {
    id: 'oversized-tee',
    kind: 'bulk',
    name: 'Oversized Boxy T-Shirt',
    category: 'essentials',
    categoryLabel: 'Go-to Outfit',
    subCategory: 'Tees & Polos',
    description:
      'Relaxed streetwear tee cut from breathable combed cotton with a thick ribbed crew collar and dropped shoulder profile.',
    features: [
      'Breathable combed cotton jersey',
      'High-density collar that resists sagging',
      'Print and embroidery ready surface',
    ],
    image: IMG_TEES,
    imageClass: 'object-left scale-[1.15]',
    minPrice: 4,
    maxPrice: 7,
    gsmOptions: [280, 350],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
    tag: 'Core Essential',
  },
  {
    id: 'regular-tee',
    kind: 'bulk',
    name: 'Classic Everyday T-Shirt',
    category: 'essentials',
    categoryLabel: 'Go-to Outfit',
    subCategory: 'Tees & Polos',
    description:
      'Tailored everyday crewneck crafted from soft, breathable cotton with reinforced shoulder-to-shoulder taping for lasting wear.',
    features: [
      'Clean tailored retail cut',
      'Reinforced neck & shoulder seams',
      'Lightweight all-season comfort',
    ],
    image: IMG_TEES,
    minPrice: 3,
    maxPrice: 6,
    gsmOptions: [280],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
  },
  {
    id: 'polo-tshirt',
    kind: 'bulk',
    name: 'Structured Knit Polo',
    category: 'essentials',
    categoryLabel: 'Go-to Outfit',
    subCategory: 'Tees & Polos',
    description:
      'Refined piqué knit collar shirt designed for elevated casual wear, corporate uniforms, and private-label embroidery.',
    features: [
      'Crisp structured knit collar',
      'Three-button tonal placket',
      'Breathable textured piqué weave',
    ],
    image: IMG_TEES,
    imageClass: 'object-right scale-[1.15]',
    minPrice: 4,
    maxPrice: 7,
    gsmOptions: [280, 350],
    sizes: APPAREL_SIZES,
    colors: CORE_COLORS,
  },
];

export const ALL_PRODUCTS: StoreProduct[] = [...RETAIL_PRODUCTS, ...BULK_PRODUCTS];
