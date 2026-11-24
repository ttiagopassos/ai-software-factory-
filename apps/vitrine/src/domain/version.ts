export function versionIsLower(app: string, minimum: string): boolean {
  const left = app.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const right = minimum.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const size = Math.max(left.length, right.length);
  for (let index = 0; index < size; index += 1) {
    const delta = (left[index] ?? 0) - (right[index] ?? 0);
    if (delta !== 0) return delta < 0;
  }
  return false;
}
