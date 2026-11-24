export function visibleFraction(input: {
  itemStart: number;
  itemSize: number;
  viewStart: number;
  viewEnd: number;
}): number {
  if (input.itemSize <= 0) return 0;
  const start = Math.max(input.itemStart, input.viewStart);
  const end = Math.min(input.itemStart + input.itemSize, input.viewEnd);
  return Math.max(0, end - start) / input.itemSize;
}
