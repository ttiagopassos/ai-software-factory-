import { discountLabel, formatBrl } from './money';

test('formata real com vírgula e milhar', () => {
  expect(formatBrl(19990)).toBe('R$ 199,90');
  expect(formatBrl(129990)).toBe('R$ 1.299,90');
  expect(formatBrl(100)).toBe('R$ 1,00');
});

test('percentual de desconto usa o sinal publicado', () => {
  expect(discountLabel(20)).toBe('−20%');
});
