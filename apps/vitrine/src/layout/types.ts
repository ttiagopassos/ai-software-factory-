export const V1_MODULE_TYPES = [
  'info_strip',
  'category_shortcuts',
  'collection_split',
  'product_grid',
  'editorial_banner',
] as const;

export const IMPLEMENTED_MODULE_TYPES = [
  'category_shortcuts',
  'product_grid',
  'editorial_banner',
] as const;

export type ImplementedModuleType = (typeof IMPLEMENTED_MODULE_TYPES)[number];

export type Destination = {
  kind: 'product' | 'category' | 'collection';
  id: string;
};

export type Target =
  | { status: 'absent' }
  | { status: 'invalid'; reference: string }
  | { status: 'present'; destination: Destination };

export type HeroSlide = {
  id: string;
  imageKey: string;
  alt: string;
  destination: Target;
};

export type ShortcutItem = {
  itemId: string;
  label: string;
  imageKey: string;
  alt: string;
  destination: Target;
};

type ModuleBase = {
  moduleId: string;
  order: number;
  documentIndex: number;
  title?: string;
  visible: boolean;
  minAppVersion?: string;
  startsAt?: string;
  endsAt?: string;
};

export type ProductGridModule = ModuleBase & {
  type: 'product_grid';
  layoutInput?: string;
  source: { kind: 'collection' | 'category'; id: string } | null;
  seeAll: Target;
  showSeeAllCard: boolean;
};

export type CategoryShortcutsModule = ModuleBase & {
  type: 'category_shortcuts';
  items: ShortcutItem[];
};

export type EditorialBannerModule = ModuleBase & {
  type: 'editorial_banner';
  imageKey: string;
  alt: string;
  destination: Target;
};

export type ImplementedModule = ProductGridModule | CategoryShortcutsModule | EditorialBannerModule;

export type PromoStrip = {
  text: string;
  endsAt: string;
  destination: Target;
};

export type HomeLayout = {
  schemaVersion: '1';
  layoutVersion: string;
  clockNow: string;
  promo: PromoStrip | null;
  hero: HeroSlide[];
  modules: ImplementedModule[];
};

export type Omission = {
  moduleId: string;
  type: string;
  reason: 'unknown_type';
};

export type ConfigWarning = {
  moduleId: string;
  field: 'layout';
  received: string;
  used: 'grid';
};

export type ParseSuccess = {
  ok: true;
  layout: HomeLayout;
  omissions: Omission[];
};

export type ParseFailure = {
  ok: false;
  reason: string;
};

export type ParseResult = ParseSuccess | ParseFailure;

export type ResolvedLayout = 'grid' | 'carousel';

export function resolveProductLayout(layoutInput?: string): {
  layout: ResolvedLayout;
  warning?: ConfigWarning['received'];
} {
  if (layoutInput == null || layoutInput === '' || layoutInput === 'grid') {
    return { layout: 'grid' };
  }
  if (layoutInput === 'carousel') return { layout: 'carousel' };
  return { layout: 'grid', warning: layoutInput };
}

export const GRID_LIMIT = 6;
export const CAROUSEL_LIMIT = 10;
