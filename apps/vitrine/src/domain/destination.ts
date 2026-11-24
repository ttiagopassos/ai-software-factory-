const PATTERN = /^vitrine:\/\/(product|category|collection)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;

export type Destination =
  | { kind: 'absent' }
  | { kind: 'invalid'; raw: string }
  | { kind: 'product'; id: string; raw: string }
  | { kind: 'category'; id: string; raw: string }
  | { kind: 'collection'; id: string; raw: string };

export function parseDestination(value: string | undefined | null): Destination {
  if (value == null || value.trim() === '') return { kind: 'absent' };
  const match = PATTERN.exec(value.trim());
  if (!match) return { kind: 'invalid', raw: value };
  const id = match[2];
  if (match[1] === 'product') return { kind: 'product', id, raw: value };
  if (match[1] === 'category') return { kind: 'category', id, raw: value };
  return { kind: 'collection', id, raw: value };
}
