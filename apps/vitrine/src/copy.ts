export const copy = {
  appName: 'Fashion Retail App',
  search: 'Busca',
  soon: 'Em breve',
  back: 'Voltar',
  tabs: ['Início', 'Categorias', 'Favoritos', 'Sacola', 'Conta'] as const,
  seeAll: 'Ver tudo',
  previous: 'Anterior',
  next: 'Próximo',
  offline: 'Sem conexão. Mostrando a última versão salva no aparelho.',
  offlineTitle: 'Sem conexão',
  offlineBody: 'Não foi possível abrir a home.',
  retry: 'Tentar de novo',
  moduleError: 'Não foi possível carregar esta parte.',
  refreshing: 'Atualizando a home…',
  refreshFailed: 'Não foi possível atualizar. A home que você está vendo continua aqui.',
  loadingHome: 'Carregando a home',
  loading: 'Carregando',
  plpEmpty: 'Nenhuma peça por aqui.',
  plpError: 'Não foi possível carregar as peças.',
  plpLoading: 'Carregando as peças',
  favorite: 'Favoritar',
  unfavorite: 'Desmarcar favorito',
  addToBag: 'Adicionar à sacola',
  addedToBag: 'Adicionado à sacola',
  pdpError: 'Não foi possível abrir esta peça.',
  pdpLoading: 'Carregando a peça',
} as const;

export function bagAccessibilityLabel(count: number): string {
  if (count <= 0) return 'Sacola';
  if (count === 1) return 'Sacola, 1 peça';
  return `Sacola, ${count} peças`;
}

export function bagBadge(count: number): string | null {
  if (count <= 0) return null;
  if (count > 99) return '99+';
  return String(count);
}

export function productAccessibilityLabel(input: {
  name: string;
  priceLabel: string;
  compareLabel?: string;
  discount?: number;
  position?: number;
  total?: number;
}): string {
  const price =
    input.compareLabel && input.discount != null
      ? `de ${input.compareLabel} por ${input.priceLabel}, ${input.discount}% de desconto`
      : input.priceLabel;
  if (input.position && input.total) {
    return `${input.name}, ${price}, item ${input.position} de ${input.total}`;
  }
  return `${input.name}, ${price}`;
}
