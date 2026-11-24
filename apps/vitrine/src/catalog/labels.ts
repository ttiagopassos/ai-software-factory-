import { discountLabel, formatBrl } from '../domain/money';
import type { Product } from './types';

export function productPriceLabel(product: Product): string {
  const current = formatBrl(product.priceCents);
  if (product.compareAtCents != null && product.discountPercent != null) {
    return `de ${formatBrl(product.compareAtCents)} por ${current}, ${product.discountPercent} de desconto`;
  }
  return current;
}

export function productCardLabel(product: Product, position?: { index: number; total: number }): string {
  const price = formatBrl(product.priceCents);
  const base = position
    ? `${product.name}, ${price}, item ${position.index} de ${position.total}`
    : `${product.name}, ${price}`;
  if (product.compareAtCents != null && product.discountPercent != null) {
    return `${base}. ${productPriceLabel(product)}`;
  }
  return base;
}

export function favoriteLabel(name: string, marked: boolean): string {
  return marked ? `Desmarcar favorito ${name}` : `Favoritar ${name}`;
}

export function discountText(product: Product): string | null {
  if (product.discountPercent == null || product.compareAtCents == null) return null;
  return discountLabel(product.discountPercent);
}
