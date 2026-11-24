export function formatBrl(cents: number): string {
  const negative = cents < 0;
  const absolute = Math.abs(Math.round(cents));
  const reais = Math.floor(absolute / 100);
  const centavos = absolute % 100;
  const grouped = reais.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negative ? '-' : ''}R$ ${grouped},${centavos.toString().padStart(2, '0')}`;
}

export function formatDiscount(percent: number): string {
  return `−${percent}%`;
}
