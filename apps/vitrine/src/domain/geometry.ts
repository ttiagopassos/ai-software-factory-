export type Rect = { y: number; height: number };

export function intersectionRatio(target: Rect, viewport: Rect): number {
  if (target.height <= 0 || viewport.height <= 0) return 0;
  const top = Math.max(target.y, viewport.y);
  const bottom = Math.min(target.y + target.height, viewport.y + viewport.height);
  const visible = Math.max(0, bottom - top);
  return visible / target.height;
}

export class VisibilityGate {
  private since: number | null = null;
  private fired = false;

  update(ratio: number, nowMs: number, holdMs = 1000): boolean {
    if (this.fired) return false;
    if (ratio < 0.5) {
      this.since = null;
      return false;
    }
    if (this.since == null) this.since = nowMs;
    if (nowMs - this.since >= holdMs) {
      this.fired = true;
      return true;
    }
    return false;
  }

  reset(): void {
    this.since = null;
    this.fired = false;
  }
}

export function productCardWidth(contentWidth: number, gap = 12): number {
  return (contentWidth - gap) / 1.2;
}

export function shortcutWidth(contentWidth: number, gap = 12): number {
  const visibleFull = 3;
  const peek = 0.2;
  return (contentWidth - (visibleFull - 1) * gap) / (visibleFull + peek);
}

export function gridCardWidth(contentWidth: number, gap = 12): number {
  return (contentWidth - gap) / 2;
}
