export function compareSemver(left: string, right: string): number {
  const a = left.split('.').map((part) => Number.parseInt(part, 10));
  const b = right.split('.').map((part) => Number.parseInt(part, 10));
  for (let index = 0; index < 3; index += 1) {
    const av = Number.isFinite(a[index]) ? a[index] : 0;
    const bv = Number.isFinite(b[index]) ? b[index] : 0;
    if (av !== bv) return av < bv ? -1 : 1;
  }
  return 0;
}

export function meetsMinVersion(appVersion: string, minVersion?: string): boolean {
  if (!minVersion) return true;
  return compareSemver(appVersion, minVersion) >= 0;
}
