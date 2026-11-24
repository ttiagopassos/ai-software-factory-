import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const Ajv2020 = require('ajv/dist/2020').default;
const addFormats = require('ajv-formats').default ?? require('ajv-formats');

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '../../..');
const schemaPath = resolve(repoRoot, 'config/home-layout/schema.json');
const defaultDocument = resolve(repoRoot, 'config/home-layout/home-layout.json');

const documentPath = process.argv[2] ? resolve(process.cwd(), process.argv[2]) : defaultDocument;
const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
const document = JSON.parse(readFileSync(documentPath, 'utf8'));

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

if (!validate(document)) {
  const details = (validate.errors ?? [])
    .map((error) => `${error.instancePath || '/'} ${error.message ?? 'inválido'}`)
    .join('\n');
  console.error(`layout recusado: ${documentPath}\n${details}`);
  process.exit(1);
}

console.log(`ok ${documentPath}`);
