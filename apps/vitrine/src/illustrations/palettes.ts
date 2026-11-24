export type Palette = {
  background: string;
  cloth: string;
  detail: string;
  shape: 'shirt' | 'pants' | 'dress' | 'coat';
};

const BACKGROUNDS = ['#E7D7C4', '#D9E2D5', '#E4D6D0', '#D5D8E4', '#E6E0D4', '#DCCFC4', '#E8E4DC', '#D7E0DC'];
const CLOTHS = ['#F7F1E8', '#F4F7F2', '#F6EEEA', '#F3F4F8', '#F8F4EA', '#F3EBE4', '#FBF8F2', '#F2F6F4'];
const DETAILS = ['#8C7358', '#5E6B57', '#8A655C', '#5C6278', '#7A6A4F', '#6E584C', '#8E8474', '#4F655C'];
const SHAPES: Palette['shape'][] = ['shirt', 'pants', 'dress', 'coat'];

function palette(index: number, shape: Palette['shape']): Palette {
  return {
    background: BACKGROUNDS[index % BACKGROUNDS.length],
    cloth: CLOTHS[index % CLOTHS.length],
    detail: DETAILS[index % DETAILS.length],
    shape,
  };
}

const keys = [
  'hero-linho',
  'hero-noite',
  'hero-oficina',
  'cat-camisas',
  'cat-calcas',
  'cat-vestidos',
  'cat-casacos',
  'banner-linho',
  'peca-camisa-linho-areia',
  'peca-camisa-linho-branca',
  'peca-calca-linho-oliva',
  'peca-vestido-linho-argila',
  'peca-casaco-leve-areia',
  'peca-camisa-manga-curta-sal',
  'peca-calca-ampla-areia',
  'peca-vestido-reto-linho',
  'peca-vestido-longo-noite',
  'peca-camisa-seda-grafite',
  'peca-calca-reta-preta',
  'peca-casaco-curto-noite',
  'peca-camisa-trabalho-crua',
  'peca-calca-oficina',
];

const shapeFor = (key: string): Palette['shape'] => {
  if (key.includes('calca')) return 'pants';
  if (key.includes('vestido')) return 'dress';
  if (key.includes('casaco')) return 'coat';
  if (key.includes('camisa') || key.includes('cat-camisas')) return 'shirt';
  return SHAPES[key.length % SHAPES.length];
};

export const palettes: Record<string, Palette> = Object.fromEntries(
  keys.map((key, index) => [key, palette(index, shapeFor(key))]),
);

export function resolveIllustration(key?: string | null): Palette | null {
  if (!key) return null;
  return palettes[key] ?? null;
}
