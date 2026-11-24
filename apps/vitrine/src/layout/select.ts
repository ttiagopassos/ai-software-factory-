import { versionIsLower } from '../domain/version';
import { IMPLEMENTED_MODULE_TYPES, type HomeModule } from './types';

const implemented = new Set<string>(IMPLEMENTED_MODULE_TYPES);

export type ShownModule = { module: HomeModule; position: number };

export type OmittedModule = { module: HomeModule; reason: 'unknown_type' | 'hidden' | 'version' | 'schedule' };

export function orderedModules(modules: HomeModule[]): HomeModule[] {
  return [...modules].sort((a, b) => a.order - b.order || a.documentIndex - b.documentIndex);
}

function outsideWindow(module: HomeModule, nowMs: number): boolean {
  if (module.startsAt) {
    const start = Date.parse(module.startsAt);
    if (!Number.isNaN(start) && nowMs < start) return true;
  }
  if (module.endsAt) {
    const end = Date.parse(module.endsAt);
    if (!Number.isNaN(end) && nowMs >= end) return true;
  }
  return false;
}

export function selectModules(
  modules: HomeModule[],
  input: { nowMs: number; appVersion: string },
): { shown: ShownModule[]; omitted: OmittedModule[] } {
  const shown: ShownModule[] = [];
  const omitted: OmittedModule[] = [];
  for (const module of orderedModules(modules)) {
    if (!implemented.has(module.type)) {
      omitted.push({ module, reason: 'unknown_type' });
      continue;
    }
    if (!module.visible) {
      omitted.push({ module, reason: 'hidden' });
      continue;
    }
    if (module.minAppVersion && versionIsLower(input.appVersion, module.minAppVersion)) {
      omitted.push({ module, reason: 'version' });
      continue;
    }
    if (outsideWindow(module, input.nowMs)) {
      omitted.push({ module, reason: 'schedule' });
      continue;
    }
    shown.push({ module, position: shown.length + 1 });
  }
  return { shown, omitted };
}

export function resolveProductLayout(value: string | undefined): {
  layout: 'grid' | 'carousel';
  warning: boolean;
  received: string | null;
} {
  if (value == null || value === '' || value === 'grid') {
    return { layout: 'grid', warning: false, received: value === 'grid' ? 'grid' : null };
  }
  if (value === 'carousel') return { layout: 'carousel', warning: false, received: 'carousel' };
  return { layout: 'grid', warning: true, received: value };
}

export function productLimit(layout: 'grid' | 'carousel'): number {
  return layout === 'carousel' ? 10 : 6;
}
