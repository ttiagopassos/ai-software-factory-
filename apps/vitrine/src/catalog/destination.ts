import type { CatalogPort } from '../catalog/types';
import type { Destination } from '../layout/types';

export async function destinationTitle(
  destination: Destination,
  catalog: CatalogPort,
): Promise<string | null> {
  if (destination.kind === 'product') {
    const product = await catalog.getProduct(destination.id);
    if (!product || product.priceCents == null) return null;
    return product.name;
  }
  if (destination.kind === 'category') {
    const category = await catalog.getCategory(destination.id);
    return category?.name ?? null;
  }
  const collection = await catalog.getCollection(destination.id);
  return collection?.name ?? null;
}
