export const LAYOUT_TTL_MS = 15 * 60 * 1000;

export function configInstantMs(clockNowIso: string, readAtMs: number, nowMs: number): number {
  const clock = Date.parse(clockNowIso);
  if (Number.isNaN(clock)) return Number.NaN;
  return clock + Math.max(0, nowMs - readAtMs);
}

export function remainingMs(
  endsAtIso: string,
  clockNowIso: string,
  readAtMs: number,
  nowMs: number,
): number {
  const ends = Date.parse(endsAtIso);
  const instant = configInstantMs(clockNowIso, readAtMs, nowMs);
  if (Number.isNaN(ends) || Number.isNaN(instant)) return Number.NaN;
  return ends - instant;
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}

export function countdownSpeech(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `A oferta termina em ${hours} horas, ${minutes} minutos e ${seconds} segundos`;
}

export function isCacheStale(readAtMs: number, nowMs: number): boolean {
  return nowMs - readAtMs >= LAYOUT_TTL_MS;
}

export function isInsideWindow(
  instantMs: number,
  startsAt?: string,
  endsAt?: string,
): boolean {
  if (startsAt) {
    const start = Date.parse(startsAt);
    if (!Number.isNaN(start) && instantMs < start) return false;
  }
  if (endsAt) {
    const end = Date.parse(endsAt);
    if (!Number.isNaN(end) && instantMs >= end) return false;
  }
  return true;
}
