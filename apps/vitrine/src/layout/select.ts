import { isInsideWindow } from '../domain/clock';
import { meetsMinVersion } from '../domain/semver';
import type { HomeLayout, ImplementedModule } from './types';

export function selectVisibleModules(
  layout: HomeLayout,
  instantMs: number,
  appVersion: string,
): ImplementedModule[] {
  return layout.modules.filter((module) => {
    if (!module.visible) return false;
    if (!meetsMinVersion(appVersion, module.minAppVersion)) return false;
    return isInsideWindow(instantMs, module.startsAt, module.endsAt);
  });
}

export function modulePosition(modules: ImplementedModule[], moduleId: string): number {
  const index = modules.findIndex((module) => module.moduleId === moduleId);
  return index < 0 ? 0 : index + 1;
}
