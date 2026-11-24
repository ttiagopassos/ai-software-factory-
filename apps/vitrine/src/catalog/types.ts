export type CatalogProduct = {
  id: string;
  name: string;
  priceCents: number | null;
  compareAtCents?: number;
  discountPercent?: number;
  imageKey: string;
  alt: string;
  categoryId: string;
  collectionIds: string[];
};

export type CatalogCategory = { id: string; name: string };
export type CatalogCollection = { id: string; name: string };

export type CatalogPort = {
  listByCollection(id: string): Promise<CatalogProduct[]>;
  listByCategory(id: string): Promise<CatalogProduct[]>;
  getProduct(id: string): Promise<CatalogProduct | null>;
  getCategory(id: string): Promise<CatalogCategory | null>;
  getCollection(id: string): Promise<CatalogCollection | null>;
};
