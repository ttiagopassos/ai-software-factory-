export type Scene =
  | 'padrao'
  | 'carregando'
  | 'offline-salvo'
  | 'offline-erro'
  | 'modulo-erro'
  | 'imagem-quebrada'
  | 'faixa-expirada';

const scenes: Scene[] = ['carregando', 'offline-salvo', 'offline-erro', 'modulo-erro', 'imagem-quebrada', 'faixa-expirada'];

export function readScene(value: string | string[] | undefined, enabled: boolean): Scene {
  if (!enabled) return 'padrao';
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw && scenes.includes(raw as Scene)) return raw as Scene;
  return 'padrao';
}
