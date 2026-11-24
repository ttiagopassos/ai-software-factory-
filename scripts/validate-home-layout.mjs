/**
 * Valida o JSON versionado da home.
 * Arquivos em v1/ e fixtures/valid-* têm de passar.
 * Arquivos em fixtures/invalid-* têm de falhar.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const layoutRoot = path.join(root, 'config', 'home-layout');
const require = createRequire(path.join(root, 'apps', 'vitrine', 'package.json'));
const Ajv2020 = require('ajv/dist/2020.js').default;
const addFormats = require('ajv-formats').default;

const schema = JSON.parse(fs.readFileSync(path.join(layoutRoot, 'schema', 'home-layout.schema.json'), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

function readJson(file) {
  const text = fs.readFileSync(file, 'utf8');
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'JSON inválido' };
  }
}

function explain(file, errors) {
  const detail = (errors ?? []).map((item) => `${item.instancePath || '/'} ${item.message}`).join('; ');
  return `${path.relative(root, file)}: ${detail || 'documento recusado'}`;
}

const failures = [];

function expectPass(file) {
  const parsed = readJson(file);
  if (!parsed.ok) {
    failures.push(`${path.relative(root, file)}: não é JSON (${parsed.error})`);
    return;
  }
  if (!validate(parsed.value)) failures.push(explain(file, validate.errors));
}

function expectFail(file) {
  const parsed = readJson(file);
  if (!parsed.ok) return;
  if (validate(parsed.value)) {
    failures.push(`${path.relative(root, file)}: deveria ser recusado e passou`);
  }
}

const published = fs.readdirSync(path.join(layoutRoot, 'v1')).filter((name) => name.endsWith('.json'));
if (published.length === 0) failures.push('config/home-layout/v1 não tem JSON');
for (const name of published) expectPass(path.join(layoutRoot, 'v1', name));

const fixtures = fs.readdirSync(path.join(layoutRoot, 'fixtures'));
const validFixtures = fixtures.filter((name) => name.startsWith('valid-'));
const invalidFixtures = fixtures.filter((name) => name.startsWith('invalid-'));
if (validFixtures.length === 0 || invalidFixtures.length === 0) {
  failures.push('faltam fixtures valid-* e invalid-*');
}
for (const name of validFixtures) expectPass(path.join(layoutRoot, 'fixtures', name));
for (const name of invalidFixtures) expectFail(path.join(layoutRoot, 'fixtures', name));

if (failures.length > 0) {
  console.error('validação do layout falhou');
  for (const line of failures) console.error(`- ${line}`);
  process.exit(1);
}

console.log(`layout ok: ${published.length} publicado(s), ${validFixtures.length} válido(s), ${invalidFixtures.length} recusado(s)`);
