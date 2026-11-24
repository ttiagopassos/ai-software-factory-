export const SCENES = [
  'home',
  'carregando',
  'offline',
  'erro',
  'imagem',
  'plp',
  'plp-vazia',
  'pdp',
  'busca',
  'expirada',
  'modulo-erro',
  'rolada',
  'padrao',
] as const;

export type Scene = (typeof SCENES)[number];

export function readScene(search: string): Scene {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const value = params.get('cena');
  if (value && (SCENES as readonly string[]).includes(value)) return value as Scene;
  return 'home';
}

export type Route =
  | { name: 'home' }
  | { name: 'busca' }
  | { name: 'plp'; kind: 'category' | 'collection'; id: string }
  | { name: 'pdp'; productId: string };

export function initialRoute(scene: Scene): Route {
  if (scene === 'busca') return { name: 'busca' };
  if (scene === 'plp') return { name: 'plp', kind: 'collection', id: 'linho-verao' };
  if (scene === 'plp-vazia') return { name: 'plp', kind: 'collection', id: 'sem-pecas' };
  if (scene === 'pdp') return { name: 'pdp', productId: 'camisa-linho-areia' };
  return { name: 'home' };
}
