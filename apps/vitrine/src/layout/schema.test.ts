import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import published from '../../../../config/home-layout/home-layout.json';

function validate(file?: string): { ok: boolean; output: string } {
  try {
    const args = ['scripts/validate-home-layout.mjs'];
    if (file) args.push(file);
    const output = execFileSync(process.execPath, args, { encoding: 'utf8' });
    return { ok: true, output };
  } catch (error) {
    const failure = error as { stdout?: string; stderr?: string };
    return { ok: false, output: `${failure.stdout ?? ''}${failure.stderr ?? ''}` };
  }
}

test('o JSON publicado e o padrão embutido passam no schema', () => {
  expect(validate().ok).toBe(true);
  expect(validate('src/layout/embedded-default.json').ok).toBe(true);
});

test('tipo fora do catálogo v1 e módulo sem id são recusados', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vitrine-layout-'));
  const unknown = join(dir, 'unknown.json');
  const missing = join(dir, 'missing.json');
  writeFileSync(
    unknown,
    JSON.stringify({
      ...published,
      modules: [
        ...published.modules,
        { module_id: 'social', type: 'social_gallery', order: 99, visible: true },
      ],
    }),
  );
  writeFileSync(
    missing,
    JSON.stringify({
      ...published,
      modules: [...published.modules, { type: 'product_grid', order: 99, visible: true }],
    }),
  );
  expect(validate(unknown).ok).toBe(false);
  expect(validate(missing).ok).toBe(false);
});
