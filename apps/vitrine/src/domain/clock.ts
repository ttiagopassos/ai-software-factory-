export const LAYOUT_TTL_MS = 15 * 60 * 1000;

export type ClockAnchor = {
  serverNowMs: number;
  monoMs: number;
};

export function anchorFromRead(
  serverNowMs: number,
  deviceNowMs: number,
  nowDeviceMs: number,
  monoMs: number,
): ClockAnchor {
  return {
    serverNowMs: serverNowMs + Math.max(0, nowDeviceMs - deviceNowMs),
    monoMs,
  };
}

export function virtualNow(anchor: ClockAnchor, monoMs: number): number {
  return anchor.serverNowMs + (monoMs - anchor.monoMs);
}

export function formatCountdown(remainingMs: number): string | null {
  if (remainingMs <= 0) return null;
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export function countdownSpeech(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `A oferta termina em ${hours} horas, ${minutes} minutos e ${seconds}`;
}

export function isCacheFresh(savedAtMs: number, nowMs: number): boolean {
  return nowMs - savedAtMs < LAYOUT_TTL_MS;
}
