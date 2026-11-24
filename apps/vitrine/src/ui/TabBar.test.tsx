import { fireEvent, render, screen } from '@testing-library/react-native';
import { TabBar } from './TabBar';

test('aba Sacola anuncia a quantidade e as outras abas não trocam de tela', async () => {
  const onHome = jest.fn();
  const onSoon = jest.fn();
  await render(<TabBar bagCount={2} onHome={onHome} onSoon={onSoon} />);
  expect(screen.getByLabelText('Sacola, 2 peças')).toBeTruthy();
  expect(screen.getByText('2')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Categorias'));
  expect(onSoon).toHaveBeenCalledTimes(1);
  expect(onHome).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('tab', { selected: true }));
  expect(onHome).toHaveBeenCalledTimes(1);
});
