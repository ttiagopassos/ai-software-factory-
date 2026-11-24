import { ImpressionGate } from './impression';

test('impressão dispara uma vez depois de 1 segundo visível', () => {
  jest.useFakeTimers();
  const gate = new ImpressionGate();
  const emit = jest.fn();
  gate.update('mod', true, emit, 1000);
  jest.advanceTimersByTime(999);
  expect(emit).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  expect(emit).toHaveBeenCalledTimes(1);
  gate.update('mod', true, emit, 1000);
  jest.advanceTimersByTime(2000);
  expect(emit).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
});

test('sair da metade zera o segundo', () => {
  jest.useFakeTimers();
  const gate = new ImpressionGate();
  const emit = jest.fn();
  gate.update('mod', true, emit, 1000);
  jest.advanceTimersByTime(700);
  gate.update('mod', false, emit, 1000);
  gate.update('mod', true, emit, 1000);
  jest.advanceTimersByTime(700);
  expect(emit).not.toHaveBeenCalled();
  jest.advanceTimersByTime(300);
  expect(emit).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
});
