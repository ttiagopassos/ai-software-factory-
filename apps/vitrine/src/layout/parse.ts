import type { HeroSlide, HomeModule, LayoutDocument, PromoStrip, ShortcutItem } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}

function parseSlide(value: unknown): HeroSlide | null {
  if (!isRecord(value)) return null;
  const slideId = text(value.slide_id);
  const image = text(value.image);
  const alt = text(value.alt);
  if (!slideId || !image || !alt) return null;
  const destination = text(value.destination);
  return destination ? { slideId, image, alt, destination } : { slideId, image, alt };
}

function parseShortcut(value: unknown): ShortcutItem | null {
  if (!isRecord(value)) return null;
  const itemId = text(value.item_id);
  const label = text(value.label);
  const image = text(value.image);
  if (!itemId || !label || !image) return null;
  const destination = text(value.destination);
  return destination ? { itemId, label, image, destination } : { itemId, label, image };
}

function parsePromo(value: unknown): PromoStrip | null {
  if (!isRecord(value)) return null;
  const label = text(value.text);
  const endsAt = text(value.ends_at);
  if (!label || !endsAt || Number.isNaN(Date.parse(endsAt))) return null;
  const destination = text(value.destination);
  return destination ? { text: label, endsAt, destination } : { text: label, endsAt };
}

function parseModule(value: unknown, documentIndex: number): HomeModule | null {
  if (!isRecord(value)) return null;
  const moduleId = text(value.module_id);
  const type = text(value.type);
  if (!moduleId || !type || typeof value.order !== 'number' || Number.isNaN(value.order)) return null;
  const module: HomeModule = {
    moduleId,
    type,
    order: value.order,
    documentIndex,
    visible: value.visible !== false,
  };
  const title = text(value.title);
  if (title) module.title = title;
  const minAppVersion = text(value.min_app_version);
  if (minAppVersion) module.minAppVersion = minAppVersion;
  const startsAt = text(value.starts_at);
  if (startsAt) module.startsAt = startsAt;
  const endsAt = text(value.ends_at);
  if (endsAt) module.endsAt = endsAt;
  const destination = text(value.destination);
  if (destination) module.destination = destination;
  if (Array.isArray(value.items)) {
    module.items = value.items.map(parseShortcut).filter((item): item is ShortcutItem => item !== null);
  }
  if (typeof value.layout === 'string') module.layout = value.layout;
  if (isRecord(value.source) && (value.source.kind === 'collection' || value.source.kind === 'category')) {
    const id = text(value.source.id);
    if (id) module.source = { kind: value.source.kind, id };
  }
  const seeAll = text(value.see_all);
  if (seeAll) module.seeAll = seeAll;
  if (value.show_see_all_card === true) module.showSeeAllCard = true;
  const image = text(value.image);
  if (image) module.image = image;
  const alt = text(value.alt);
  if (alt) module.alt = alt;
  return module;
}

export type ParseResult = { ok: true; document: LayoutDocument } | { ok: false; reason: string };

export function parseLayoutDocument(input: unknown): ParseResult {
  if (!isRecord(input)) return { ok: false, reason: 'not_object' };
  if (input.schema_version !== 1) return { ok: false, reason: 'schema_version' };
  const layoutVersion = text(input.layout_version);
  const clock = text(input.clock);
  if (!layoutVersion || !clock || Number.isNaN(Date.parse(clock))) return { ok: false, reason: 'clock' };
  if (!isRecord(input.hero) || !Array.isArray(input.hero.slides)) return { ok: false, reason: 'hero' };
  if (!Array.isArray(input.modules)) return { ok: false, reason: 'modules' };
  const slides = input.hero.slides.map(parseSlide).filter((slide): slide is HeroSlide => slide !== null);
  const modules = input.modules
    .map((item, index) => parseModule(item, index))
    .filter((item): item is HomeModule => item !== null);
  return {
    ok: true,
    document: {
      schemaVersion: 1,
      layoutVersion,
      clock,
      promo: input.promo_strip == null ? null : parsePromo(input.promo_strip),
      slides,
      modules,
    },
  };
}
