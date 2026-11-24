export type HeaderMode = 'flow' | 'overlay' | 'hidden';

export function reduceHeader(mode: HeaderMode, y: number, dy: number): HeaderMode {
  if (y <= 0) return 'flow';
  if (dy > 8) return 'hidden';
  if (dy < -8) return 'overlay';
  return mode;
}
