import type { Product } from './types';

type RawProduct = {
  productId: string;
  name: string;
  priceCents: number | null;
  compareAtCents?: number;
  discountPercent?: number;
  imageKey: string;
  categoryId: string;
  collectionIds: string[];
};

const raw: RawProduct[] = [
  {
    productId: 'peca-camisa-linho',
    name: 'Camisa de linho areia',
    priceCents: 19990,
    compareAtCents: 24990,
    discountPercent: 20,
    imageKey: 'peca-camisa-linho',
    categoryId: 'camisas',
    collectionIds: ['novos', 'destaques', 'verao-claro', 'linho', 'selecao-frete'],
  },
  {
    productId: 'peca-calca-reta',
    name: 'Calça reta oliva',
    priceCents: 22990,
    imageKey: 'peca-calca-reta',
    categoryId: 'calcas',
    collectionIds: ['novos', 'destaques', 'selecao-frete'],
  },
  {
    productId: 'peca-vestido-midi',
    name: 'Vestido midi céu',
    priceCents: 29990,
    compareAtCents: 34990,
    discountPercent: 14,
    imageKey: 'peca-vestido-midi',
    categoryId: 'vestidos',
    collectionIds: ['novos', 'destaques', 'verao-claro'],
  },
  {
    productId: 'peca-casaco-curto',
    name: 'Casaco curto barro',
    priceCents: 39990,
    imageKey: 'peca-casaco-curto',
    categoryId: 'casacos',
    collectionIds: ['novos', 'noite-curta'],
  },
  {
    productId: 'peca-camisa-listrada',
    name: 'Camisa listrada bruma',
    priceCents: 17990,
    imageKey: 'peca-camisa-listrada',
    categoryId: 'camisas',
    collectionIds: ['novos', 'linho'],
  },
  {
    productId: 'peca-calca-ampla',
    name: 'Calça ampla carvão',
    priceCents: 21990,
    compareAtCents: 25990,
    discountPercent: 15,
    imageKey: 'peca-calca-ampla',
    categoryId: 'calcas',
    collectionIds: ['novos', 'destaques'],
  },
  {
    productId: 'peca-vestido-alca',
    name: 'Vestido de alça marfim',
    priceCents: 25990,
    imageKey: 'peca-vestido-alca',
    categoryId: 'vestidos',
    collectionIds: ['novos', 'verao-claro'],
  },
  {
    productId: 'peca-jaqueta-leve',
    name: 'Jaqueta leve musgo',
    priceCents: 34990,
    imageKey: 'peca-jaqueta-leve',
    categoryId: 'casacos',
    collectionIds: ['novos'],
  },
  {
    productId: 'peca-saia-prego',
    name: 'Saia prega areia',
    priceCents: 18990,
    imageKey: 'peca-saia-prego',
    categoryId: 'vestidos',
    collectionIds: ['verao-claro', 'linho'],
  },
  {
    productId: 'peca-tricot-areia',
    name: 'Tricô areia',
    priceCents: 15990,
    imageKey: 'peca-tricot-areia',
    categoryId: 'casacos',
    collectionIds: ['noite-curta', 'selecao-frete'],
  },
  {
    productId: 'peca-sem-preco',
    name: 'Peça sem preço',
    priceCents: null,
    imageKey: 'peca-camisa-linho',
    categoryId: 'camisas',
    collectionIds: ['incompleta'],
  },
];

export const exampleProducts: Product[] = raw.flatMap((item) => {
  if (item.priceCents == null) return [];
  return [
    {
      productId: item.productId,
      name: item.name,
      priceCents: item.priceCents,
      compareAtCents: item.compareAtCents,
      discountPercent: item.discountPercent,
      imageKey: item.imageKey,
      categoryId: item.categoryId,
      collectionIds: item.collectionIds,
    },
  ];
});

export const exampleCategories: Record<string, string> = {
  camisas: 'Camisas',
  calcas: 'Calças',
  vestidos: 'Vestidos',
  casacos: 'Casacos',
};

export const exampleCollections: Record<string, string> = {
  novos: 'Novos',
  destaques: 'Em destaque',
  'verao-claro': 'Verão claro',
  'noite-curta': 'Noite curta',
  linho: 'Linho cru',
  'selecao-frete': 'Frete em peças selecionadas',
  'colecao-vazia': 'Coleção vazia',
  incompleta: 'Incompleta',
};

export const pricedExampleIds = new Set(exampleProducts.map((item) => item.productId));
