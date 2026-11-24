export type HeaderMotion = {
  visible: boolean;
  accum: number;
  lastY: number;
};

export const HEADER_HIDE_DP = 8;

export function initialHeaderMotion(): HeaderMotion {
  return { visible: true, accum: 0, lastY: 0 };
}

export function stepHeaderVisibility(state: HeaderMotion, y: number, stickY = 0): HeaderMotion {
  const nextY = Math.max(0, y);
  if (nextY <= stickY) return { visible: true, accum: 0, lastY: nextY };
  const baseline = state.lastY < stickY ? stickY : state.lastY;
  const delta = nextY - baseline;
  let accum = state.accum + delta;
  let visible = state.visible;
  if (accum > HEADER_HIDE_DP) {
    visible = false;
    accum = 0;
  } else if (accum < -HEADER_HIDE_DP) {
    visible = true;
    accum = 0;
  }
  return { visible, accum, lastY: nextY };
}

export function compensateScroll(scrollY: number, removedHeight: number): number {
  if (scrollY <= 0 || removedHeight <= 0) return Math.max(0, scrollY);
  return Math.max(0, scrollY - removedHeight);
}
