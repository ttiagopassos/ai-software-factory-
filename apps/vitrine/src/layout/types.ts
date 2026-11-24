export const IMPLEMENTED_MODULE_TYPES = ['category_shortcuts', 'product_grid', 'editorial_banner'] as const;

export type ImplementedModuleType = (typeof IMPLEMENTED_MODULE_TYPES)[number];

export type HeroSlide = {
  slideId: string;
  image: string;
  alt: string;
  destination?: string;
};

export type PromoStrip = {
  text: string;
  endsAt: string;
  destination?: string;
};

export type ShortcutItem = {
  itemId: string;
  label: string;
  image: string;
  destination?: string;
};

export type ProductSource = {
  kind: 'collection' | 'category';
  id: string;
};

export type HomeModule = {
  moduleId: string;
  type: string;
  order: number;
  documentIndex: number;
  title?: string;
  visible: boolean;
  minAppVersion?: string;
  startsAt?: string;
  endsAt?: string;
  destination?: string;
  items?: ShortcutItem[];
  layout?: string;
  source?: ProductSource;
  seeAll?: string;
  showSeeAllCard?: boolean;
  image?: string;
  alt?: string;
};

export type LayoutDocument = {
  schemaVersion: number;
  layoutVersion: string;
  clock: string;
  promo: PromoStrip | null;
  slides: HeroSlide[];
  modules: HomeModule[];
};

export type StoredLayout = {
  document: LayoutDocument;
  savedAtMs: number;
  serverNowMs: number;
  deviceNowMs: number;
};
