import { parseDestination, type Destination } from '../domain/destination';
import type { CatalogAdapter } from './types';

export type ResolvedDestination =
  | { kind: 'absent' }
  | { kind: 'invalid'; raw: string }
  | { kind: 'product'; id: string }
  | { kind: 'listing'; listing: 'category' | 'collection'; id: string };

export function resolveDestination(value: string | undefined, adapter: CatalogAdapter): ResolvedDestination {
  const parsed: Destination = parseDestination(value);
  if (parsed.kind === 'absent') return { kind: 'absent' };
  if (parsed.kind === 'invalid') return { kind: 'invalid', raw: parsed.raw };
  if (parsed.kind === 'product') {
    return adapter.hasProduct(parsed.id) ? { kind: 'product', id: parsed.id } : { kind: 'invalid', raw: parsed.raw };
  }
  return adapter.hasListing(parsed.kind, parsed.id)
    ? { kind: 'listing', listing: parsed.kind, id: parsed.id }
    : { kind: 'invalid', raw: parsed.raw };
}
