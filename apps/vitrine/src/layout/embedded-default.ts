import type { LayoutDocument } from './types';

/** Entra só quando não há último layout válido. Sem faixa promocional. */
export const embeddedDefault: LayoutDocument = {
  schemaVersion: 1,
  layoutVersion: 'embutido',
  clock: '2026-11-24T16:00:00-03:00',
  promo: null,
  slides: [
    {
      slideId: 'hero-verao',
      image: 'hero-verao',
      alt: 'Peças leves em tons de areia e céu',
      destination: 'vitrine://collection/verao-claro',
    },
    {
      slideId: 'hero-noite',
      image: 'hero-noite',
      alt: 'Casacos curtos para a noite',
      destination: 'vitrine://collection/noite-curta',
    },
    {
      slideId: 'hero-linho',
      image: 'hero-linho',
      alt: 'Linho cru em corte reto',
      destination: 'vitrine://collection/linho',
    },
  ],
  modules: [
    {
      moduleId: 'atalhos-padrao',
      type: 'category_shortcuts',
      order: 10,
      documentIndex: 0,
      title: 'Categorias',
      visible: true,
      items: [
        { itemId: 'atalho-camisas', label: 'Camisas', image: 'cat-camisas', destination: 'vitrine://category/camisas' },
        { itemId: 'atalho-calcas', label: 'Calças', image: 'cat-calcas', destination: 'vitrine://category/calcas' },
        { itemId: 'atalho-vestidos', label: 'Vestidos', image: 'cat-vestidos', destination: 'vitrine://category/vestidos' },
        { itemId: 'atalho-casacos', label: 'Casacos', image: 'cat-casacos', destination: 'vitrine://category/casacos' },
      ],
    },
    {
      moduleId: 'vitrine-padrao',
      type: 'product_grid',
      order: 20,
      documentIndex: 1,
      title: 'Novos',
      visible: true,
      layout: 'carousel',
      source: { kind: 'collection', id: 'novos' },
      seeAll: 'vitrine://collection/novos',
    },
  ],
};
