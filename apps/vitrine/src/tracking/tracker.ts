export type ModuleImpression = {
  name: 'home_module_impression';
  module_id: string;
  type: string;
  position: number;
  layout?: 'grid' | 'carousel';
};

export type ModuleClick = {
  name: 'home_module_click';
  module_id: string;
  type: string;
  position: number;
  layout?: 'grid' | 'carousel';
  item_position?: number;
  product_id?: string;
};

export type ItemImpression = {
  name: 'home_item_impression';
  module_id: string;
  layout: 'grid' | 'carousel';
  item_position: number;
  product_id: string;
};

export type HeroImpression = {
  name: 'home_hero_impression';
  area: 'hero';
  slide_id: string;
  slide_position: number;
};

export type HeroClick = {
  name: 'home_hero_click';
  area: 'hero';
  slide_id: string;
  slide_position: number;
};

export type PromoImpression = { name: 'home_promo_impression'; area: 'promo_strip' };
export type PromoClick = { name: 'home_promo_click'; area: 'promo_strip' };
export type SearchImpression = { name: 'home_search_impression'; area: 'search' };
export type SearchClick = { name: 'home_search_click'; area: 'search' };

export type ModuleOmitted = {
  name: 'home_module_omitted';
  module_id: string;
  type: string;
  reason: 'unknown_type';
};

export type ConfigWarningEvent = {
  name: 'home_config_warning';
  module_id: string;
  field: 'layout';
  received: string;
  used: 'grid';
};

export type DestinationError = {
  name: 'home_destination_error';
  module_id?: string;
  reference: string;
  reason: 'invalid_destination';
};

export type HomeEvent =
  | ModuleImpression
  | ModuleClick
  | ItemImpression
  | HeroImpression
  | HeroClick
  | PromoImpression
  | PromoClick
  | SearchImpression
  | SearchClick
  | ModuleOmitted
  | ConfigWarningEvent
  | DestinationError;

const VISIT_GAP_MS = 30 * 60 * 1000;

export class Tracker {
  readonly events: HomeEvent[] = [];
  private visitId = 1;
  private lastInteraction = 0;
  private seen = new Set<string>();

  constructor(nowMs = 0) {
    this.lastInteraction = nowMs;
  }

  get currentVisitId(): number {
    return this.visitId;
  }

  markInteraction(nowMs: number): void {
    this.rollVisit(nowMs);
    this.lastInteraction = nowMs;
  }

  private rollVisit(nowMs: number): void {
    if (nowMs - this.lastInteraction >= VISIT_GAP_MS) {
      this.visitId += 1;
      this.seen.clear();
    }
  }

  track(event: HomeEvent, dedupeKey?: string, nowMs = Date.now()): boolean {
    this.rollVisit(nowMs);
    if (dedupeKey) {
      const key = `${this.visitId}:${dedupeKey}`;
      if (this.seen.has(key)) return false;
      this.seen.add(key);
    }
    this.events.push(event);
    return true;
  }

  names(): string[] {
    return this.events.map((event) => event.name);
  }
}
