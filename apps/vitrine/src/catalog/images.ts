import type { ImageSource } from 'expo-image';

const catalog: Record<string, ImageSource> = {
  'peca-camisa-linho': require('../../assets/catalog/peca-camisa-linho.png'),
  'peca-calca-reta': require('../../assets/catalog/peca-calca-reta.png'),
  'peca-vestido-midi': require('../../assets/catalog/peca-vestido-midi.png'),
  'peca-casaco-curto': require('../../assets/catalog/peca-casaco-curto.png'),
  'peca-camisa-listrada': require('../../assets/catalog/peca-camisa-listrada.png'),
  'peca-calca-ampla': require('../../assets/catalog/peca-calca-ampla.png'),
  'peca-vestido-alca': require('../../assets/catalog/peca-vestido-alca.png'),
  'peca-jaqueta-leve': require('../../assets/catalog/peca-jaqueta-leve.png'),
  'peca-saia-prego': require('../../assets/catalog/peca-saia-prego.png'),
  'peca-tricot-areia': require('../../assets/catalog/peca-tricot-areia.png'),
  'cat-camisas': require('../../assets/catalog/cat-camisas.png'),
  'cat-calcas': require('../../assets/catalog/cat-calcas.png'),
  'cat-vestidos': require('../../assets/catalog/cat-vestidos.png'),
  'cat-casacos': require('../../assets/catalog/cat-casacos.png'),
  'hero-verao': require('../../assets/catalog/hero-verao.png'),
  'hero-noite': require('../../assets/catalog/hero-noite.png'),
  'hero-linho': require('../../assets/catalog/hero-linho.png'),
  'banner-linho': require('../../assets/catalog/banner-linho.png'),
};

export function imageSource(key: string | undefined): ImageSource | null {
  if (!key) return null;
  return catalog[key] ?? null;
}
