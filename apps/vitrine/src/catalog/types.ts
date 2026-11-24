export type Product = {
  productId: string;
  name: string;
  priceCents: number;
  compareAtCents?: number;
  discountPercent?: number;
  imageKey: string;
  categoryId: string;
  collectionIds: string[];
};

export type SourceResult = { status: 'ok'; products: Product[] } | { status: 'empty' } | { status: 'error' };

export type CatalogAdapter = {
  productsFor(kind: 'collection' | 'category', id: string): Promise<SourceResult>;
  product(id: string): Promise<Product | null>;
  listingTitle(kind: 'collection' | 'category', id: string): string | null;
  hasListing(kind: 'collection' | 'category', id: string): boolean;
  hasProduct(id: string): boolean;
};
