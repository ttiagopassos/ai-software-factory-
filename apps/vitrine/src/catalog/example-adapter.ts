import {
  exampleCategories,
  exampleCollections,
  exampleProducts,
} from './example-catalog';
import type { CatalogAdapter, Product, SourceResult } from './types';

export type ExampleAdapterOptions = {
  failIds?: string[];
};

export function createExampleAdapter(options: ExampleAdapterOptions = {}): CatalogAdapter {
  const fail = new Set(options.failIds ?? []);
  const byId = new Map(exampleProducts.map((item) => [item.productId, item]));

  function list(kind: 'collection' | 'category', id: string): Product[] {
    if (kind === 'collection') return exampleProducts.filter((item) => item.collectionIds.includes(id));
    return exampleProducts.filter((item) => item.categoryId === id);
  }

  return {
    async productsFor(kind, id) {
      if (fail.has(id)) return { status: 'error' };
      const known = kind === 'collection' ? id in exampleCollections : id in exampleCategories;
      if (!known) return { status: 'error' };
      const products = list(kind, id);
      if (products.length === 0) return { status: 'empty' };
      return { status: 'ok', products };
    },
    async product(id) {
      return byId.get(id) ?? null;
    },
    listingTitle(kind, id) {
      const table = kind === 'collection' ? exampleCollections : exampleCategories;
      return table[id] ?? null;
    },
    hasListing(kind, id) {
      const table = kind === 'collection' ? exampleCollections : exampleCategories;
      return id in table;
    },
    hasProduct(id) {
      return byId.has(id);
    },
  };
}

export function sourceResult(adapter: CatalogAdapter, kind: 'collection' | 'category', id: string): Promise<SourceResult> {
  return adapter.productsFor(kind, id);
}
