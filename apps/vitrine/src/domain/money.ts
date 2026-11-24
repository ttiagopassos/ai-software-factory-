export function formatBrl(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const reais = Math.floor(abs / 100);
  const centavos = abs % 100;
  const grouped = reais.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const text = `R$ ${grouped},${String(centavos).padStart(2, '0')}`;
  return negative ? `-${text}` : text;
}

export function discountLabel(percent: number): string {
  return `−${percent}%`;
}
