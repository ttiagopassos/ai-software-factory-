export const VISIT_IDLE_MS = 30 * 60 * 1000;

export type VisitState = {
  id: string;
  lastInteractionMs: number;
};

export function touchVisit(
  state: VisitState | null,
  nowMs: number,
  nextId: () => string,
): { state: VisitState; startedNew: boolean } {
  if (!state || nowMs - state.lastInteractionMs >= VISIT_IDLE_MS) {
    return { state: { id: nextId(), lastInteractionMs: nowMs }, startedNew: true };
  }
  return { state: { id: state.id, lastInteractionMs: nowMs }, startedNew: false };
}
