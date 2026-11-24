import type {
  Destination,
  HeroSlide,
  HomeLayout,
  ImplementedModule,
  Omission,
  ParseResult,
  PromoStrip,
  ShortcutItem,
  Target,
} from './types';
import { IMPLEMENTED_MODULE_TYPES } from './types';

const IMPLEMENTED = new Set<string>(IMPLEMENTED_MODULE_TYPES);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function destinationReference(value: unknown): string {
  if (!isRecord(value)) return String(value);
  const kind = typeof value.kind === 'string' ? value.kind : '?';
  const id = typeof value.id === 'string' ? value.id : '?';
  return `${kind}:${id}`;
}

export function readTarget(value: unknown): Target {
  if (value == null) return { status: 'absent' };
  if (!isRecord(value)) return { status: 'invalid', reference: destinationReference(value) };
  const kind = value.kind;
  const id = value.id;
  if (
    (kind === 'product' || kind === 'category' || kind === 'collection') &&
    typeof id === 'string' &&
    id.length > 0
  ) {
    const destination: Destination = { kind, id };
    return { status: 'present', destination };
  }
  return { status: 'invalid', reference: destinationReference(value) };
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function parseHero(value: unknown): { ok: true; slides: HeroSlide[] } | { ok: false } {
  if (!isRecord(value) || !Array.isArray(value.slides)) return { ok: false };
  const slides: HeroSlide[] = [];
  for (const slide of value.slides) {
    if (!isRecord(slide)) continue;
    if (typeof slide.id !== 'string' || slide.id.length === 0) continue;
    slides.push({
      id: slide.id,
      imageKey: typeof slide.image_key === 'string' ? slide.image_key : '',
      alt: typeof slide.alt === 'string' ? slide.alt : '',
      destination: readTarget(slide.destination),
    });
  }
  return { ok: true, slides };
}

function parsePromo(value: unknown): PromoStrip | null {
  if (!isRecord(value)) return null;
  if (typeof value.text !== 'string' || value.text.trim().length === 0) return null;
  if (typeof value.ends_at !== 'string') return null;
  return {
    text: value.text,
    endsAt: value.ends_at,
    destination: readTarget(value.destination),
  };
}

function parseShortcuts(raw: Record<string, unknown>): ShortcutItem[] {
  if (!Array.isArray(raw.items)) return [];
  const items: ShortcutItem[] = [];
  for (const item of raw.items) {
    if (!isRecord(item)) continue;
    if (typeof item.item_id !== 'string' || typeof item.label !== 'string') continue;
    if (item.label.trim().length === 0) continue;
    items.push({
      itemId: item.item_id,
      label: item.label,
      imageKey: typeof item.image_key === 'string' ? item.image_key : '',
      alt: typeof item.alt === 'string' ? item.alt : item.label,
      destination: readTarget(item.destination),
    });
  }
  return items;
}

function parseModule(
  raw: unknown,
  index: number,
): { kind: 'module'; module: ImplementedModule } | { kind: 'omit'; omission?: Omission } | { kind: 'skip' } {
  if (!isRecord(raw)) return { kind: 'skip' };
  const moduleId = raw.module_id;
  const type = raw.type;
  if (typeof moduleId !== 'string' || moduleId.length === 0 || typeof type !== 'string' || type.length === 0) {
    return { kind: 'skip' };
  }
  if (!IMPLEMENTED.has(type)) {
    return { kind: 'omit', omission: { moduleId, type, reason: 'unknown_type' } };
  }
  const order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : index;
  const base = {
    moduleId,
    order,
    documentIndex: index,
    title: readOptionalString(raw.title),
    visible: raw.visible !== false,
    minAppVersion: readOptionalString(raw.min_app_version),
    startsAt: readOptionalString(raw.starts_at),
    endsAt: readOptionalString(raw.ends_at),
  };
  if (type === 'product_grid') {
    const source = isRecord(raw.source) ? raw.source : null;
    const sourceKind = source?.kind;
    const sourceId = source?.id;
    let parsedSource: { kind: 'collection' | 'category'; id: string } | null = null;
    if (
      (sourceKind === 'collection' || sourceKind === 'category') &&
      typeof sourceId === 'string' &&
      sourceId.length > 0
    ) {
      parsedSource = { kind: sourceKind, id: sourceId };
    }
    return {
      kind: 'module',
      module: {
        ...base,
        type: 'product_grid',
        layoutInput: typeof raw.layout === 'string' ? raw.layout : undefined,
        source: parsedSource,
        seeAll: readTarget(raw.see_all),
        showSeeAllCard: raw.show_see_all_card === true,
      },
    };
  }
  if (type === 'category_shortcuts') {
    return {
      kind: 'module',
      module: {
        ...base,
        type: 'category_shortcuts',
        items: parseShortcuts(raw),
      },
    };
  }
  return {
    kind: 'module',
    module: {
      ...base,
      type: 'editorial_banner',
      imageKey: typeof raw.image_key === 'string' ? raw.image_key : '',
      alt: typeof raw.alt === 'string' ? raw.alt : '',
      destination: readTarget(raw.destination),
    },
  };
}

export function parseLayoutDocument(input: unknown): ParseResult {
  if (!isRecord(input)) return { ok: false, reason: 'not_object' };
  if (input.schema_version !== '1') return { ok: false, reason: 'schema_version' };
  if (typeof input.layout_version !== 'string' || input.layout_version.length === 0) {
    return { ok: false, reason: 'layout_version' };
  }
  if (!isRecord(input.clock) || typeof input.clock.now !== 'string' || Number.isNaN(Date.parse(input.clock.now))) {
    return { ok: false, reason: 'clock' };
  }
  if (!Array.isArray(input.modules)) return { ok: false, reason: 'modules' };
  const hero = parseHero(input.hero);
  if (!hero.ok) return { ok: false, reason: 'hero' };

  const modules: ImplementedModule[] = [];
  const omissions: Omission[] = [];
  input.modules.forEach((raw, index) => {
    const parsed = parseModule(raw, index);
    if (parsed.kind === 'module') modules.push(parsed.module);
    if (parsed.kind === 'omit' && parsed.omission) omissions.push(parsed.omission);
  });
  modules.sort((a, b) => a.order - b.order || a.documentIndex - b.documentIndex);

  const layout: HomeLayout = {
    schemaVersion: '1',
    layoutVersion: input.layout_version,
    clockNow: input.clock.now,
    promo: input.promo_strip == null ? null : parsePromo(input.promo_strip),
    hero: hero.slides,
    modules,
  };
  return { ok: true, layout, omissions };
}
