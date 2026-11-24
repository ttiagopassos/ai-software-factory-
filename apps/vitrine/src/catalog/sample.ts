import type { CatalogCategory, CatalogCollection, CatalogPort, CatalogProduct } from './types';

const categories: CatalogCategory[] = [
  { id: 'camisas', name: 'Camisas' },
  { id: 'calcas', name: 'Calças' },
  { id: 'vestidos', name: 'Vestidos' },
  { id: 'casacos', name: 'Casacos' },
];

const collections: CatalogCollection[] = [
  { id: 'linho-verao', name: 'Linho de verão' },
  { id: 'noite-clara', name: 'Noite clara' },
  { id: 'oficina', name: 'Oficina' },
  { id: 'sem-pecas', name: 'Sem peças' },
];

const products: CatalogProduct[] = [
  piece('camisa-linho-areia', 'Camisa de linho areia', 19990, 'camisas', ['linho-verao'], { compare: 24990, discount: 20 }),
  piece('camisa-linho-branca', 'Camisa de linho branca', 18990, 'camisas', ['linho-verao']),
  piece('calca-linho-oliva', 'Calça de linho oliva', 25990, 'calcas', ['linho-verao']),
  piece('vestido-linho-argila', 'Vestido de linho argila', 32990, 'vestidos', ['linho-verao'], { compare: 39990, discount: 18 }),
  piece('casaco-leve-areia', 'Casaco leve areia', 45990, 'casacos', ['linho-verao']),
  piece('camisa-manga-curta-sal', 'Camisa manga curta sal', 16990, 'camisas', ['linho-verao']),
  piece('calca-ampla-areia', 'Calça ampla areia', 27990, 'calcas', ['linho-verao']),
  piece('vestido-reto-linho', 'Vestido reto de linho', 34990, 'vestidos', ['linho-verao']),
  piece('vestido-longo-noite', 'Vestido longo noite', 58990, 'vestidos', ['noite-clara'], { compare: 69400, discount: 15 }),
  piece('camisa-seda-grafite', 'Camisa de seda grafite', 31990, 'camisas', ['noite-clara']),
  piece('calca-reta-preta', 'Calça reta preta', 29990, 'calcas', ['noite-clara']),
  piece('casaco-curto-noite', 'Casaco curto noite', 52990, 'casacos', ['noite-clara']),
  piece('camisa-trabalho-crua', 'Camisa de trabalho crua', 14990, 'camisas', ['oficina']),
  piece('calca-oficina', 'Calça de oficina', 21990, 'calcas', ['oficina']),
  piece('sem-preco', 'Peça sem preço', null, 'camisas', ['linho-verao']),
];

function piece(
  id: string,
  name: string,
  priceCents: number | null,
  categoryId: string,
  collectionIds: string[],
  offer?: { compare: number; discount: number },
): CatalogProduct {
  return {
    id,
    name,
    priceCents,
    compareAtCents: offer?.compare,
    discountPercent: offer?.discount,
    imageKey: `peca-${id}`,
    alt: `Ilustração de ${name.charAt(0).toLowerCase()}${name.slice(1)}`,
    categoryId,
    collectionIds,
  };
}

export function sellable(product: CatalogProduct): product is CatalogProduct & { priceCents: number } {
  return typeof product.priceCents === 'number';
}

export type SampleCatalogOptions = {
  delayMs?: number;
  failIds?: string[];
};

export function createSampleCatalog(options: SampleCatalogOptions = {}): CatalogPort {
  const fail = new Set(options.failIds ?? []);
  const wait = async (id: string) => {
    if (options.delayMs) await new Promise((resolve) => setTimeout(resolve, options.delayMs));
    if (fail.has(id)) throw new Error(`catalog_failed:${id}`);
  };
  const priced = (list: CatalogProduct[]) => list.filter(sellable);
  return {
    async listByCollection(id) {
      await wait(id);
      return priced(products.filter((product) => product.collectionIds.includes(id)));
    },
    async listByCategory(id) {
      await wait(id);
      return priced(products.filter((product) => product.categoryId === id));
    },
    async getProduct(id) {
      await wait(id);
      return products.find((product) => product.id === id) ?? null;
    },
    async getCategory(id) {
      return categories.find((category) => category.id === id) ?? null;
    },
    async getCollection(id) {
      return collections.find((collection) => collection.id === id) ?? null;
    },
  };
}

export const sampleCategories = categories;
export const sampleCollections = collections;
export const sampleProducts = products;
